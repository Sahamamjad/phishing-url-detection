"""
URL feature extraction for phishing detection.
Each function documents one signal used by the ML model — keep vectors aligned with FEATURE_ORDER.
"""

from __future__ import annotations

import re
from urllib.parse import urlparse

import numpy as np

# Keywords often abused in phishing lures (lowercase comparison).
SUSPICIOUS_WORDS = [
    "login",
    "verify",
    "update",
    "secure",
    "account",
    "bank",
    "password",
    "confirm",
]

# Popular shorteners — links may obscure the final destination.
SHORTENER_HOSTS = {
    "bit.ly",
    "goo.gl",
    "tinyurl.com",
    "t.co",
    "ow.ly",
    "is.gd",
    "buff.ly",
    "cutt.ly",
    "rebrand.ly",
    "adf.ly",
    "short.link",
    "tiny.cc",
}

# Column order must match training / model feature_names.pkl
FEATURE_ORDER = [
    "url_length",
    "domain_length",
    "num_dots",
    "num_hyphens",
    "num_digits",
    "num_special_chars",
    "uses_https",
    "has_ip_address",
    "has_suspicious_word",
    "num_subdomains",
    "is_shortener",
    "has_at_symbol",
    "has_double_slash_after_protocol",
    "path_length",
    "query_length",
]


def _normalize_url(url: str) -> str:
    """Add a default scheme so urlparse can split host/path reliably."""
    url = (url or "").strip()
    if not url:
        return ""
    if not re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*://", url):
        return "http://" + url
    return url


def _count_subdomains(hostname: str) -> int:
    """
    Heuristic subdomain count for common TLDs (demo-friendly, not full PSL).
    e.g. www.google.com -> 1, mail.staff.uni.edu -> 2 for .edu style.
    """
    if not hostname or _is_ip(hostname):
        return 0
    parts = hostname.lower().split(".")
    if len(parts) <= 2:
        return max(0, len(parts) - 2)
    # Treat last two labels as domain + TLD for *.com / *.org style
    return max(0, len(parts) - 2)


def _is_ip(hostname: str) -> bool:
    if not hostname:
        return False
    # IPv4
    if re.match(
        r"^((25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(25[0-5]|2[0-4]\d|[01]?\d\d?)$",
        hostname,
    ):
        return True
    # Simplified IPv6 bracket form
    if hostname.startswith("[") and hostname.endswith("]"):
        return True
    return False


def _has_suspicious_word(url_lower: str) -> int:
    return int(any(w in url_lower for w in SUSPICIOUS_WORDS))


def _has_double_slash_after_protocol(raw: str, scheme: str) -> int:
    """
    Detect an extra '//' in the authority/path segment (sometimes used in obfuscation).
    """
    if not scheme:
        return 0
    rest = raw.split("://", 1)[-1]
    # Remove leading slashes that belong to authority delimiter
    rest = rest.lstrip("/")
    return int("//" in rest)


def _count_special_chars(url: str) -> int:
    """Non-alphanumeric characters excluding dot and hyphen (counted separately)."""
    return sum(1 for c in url if not c.isalnum() and c not in ".-")


def extract_features_dict(url: str) -> dict[str, float]:
    """Return human-readable feature names and values for API responses."""
    raw = url or ""
    normalized = _normalize_url(raw)
    parsed = urlparse(normalized)
    hostname = (parsed.hostname or "").lower()
    path = parsed.path or ""
    query = parsed.query or ""

    url_lower = raw.lower()
    full_lower = normalized.lower()

    uses_https = int(parsed.scheme == "https")
    has_ip = int(_is_ip(hostname))
    shortener = int(hostname in SHORTENER_HOSTS or hostname.endswith(".ly"))

    features = {
        "url_length": float(len(raw) if raw else len(normalized)),
        "domain_length": float(len(hostname)),
        "num_dots": float(hostname.count(".")),
        "num_hyphens": float(hostname.count("-")),
        "num_digits": float(sum(c.isdigit() for c in hostname)),
        "num_special_chars": float(_count_special_chars(raw if raw else normalized)),
        "uses_https": float(uses_https),
        "has_ip_address": float(has_ip),
        "has_suspicious_word": float(_has_suspicious_word(full_lower)),
        "num_subdomains": float(_count_subdomains(hostname)),
        "is_shortener": float(shortener),
        "has_at_symbol": float("@" in raw),
        "has_double_slash_after_protocol": float(
            _has_double_slash_after_protocol(normalized, parsed.scheme)
        ),
        "path_length": float(len(path)),
        "query_length": float(len(query)),
    }
    return features


def extract_feature_vector(url: str) -> np.ndarray:
    """Ordered numeric vector for sklearn predict_proba."""
    d = extract_features_dict(url)
    return np.array([d[k] for k in FEATURE_ORDER], dtype=np.float64).reshape(1, -1)


def feature_dict_for_display(url: str) -> list[dict]:
    """List of {label, value, description} for the frontend."""
    d = extract_features_dict(url)
    descriptions = {
        "url_length": "Total characters in the submitted URL string",
        "domain_length": "Length of the hostname",
        "num_dots": "Dots in the domain (often higher with subdomains)",
        "num_hyphens": "Hyphens in the domain",
        "num_digits": "Numeric digits in the hostname",
        "num_special_chars": "Symbols excluding letters, digits, dot, hyphen",
        "uses_https": "1 if scheme is HTTPS",
        "has_ip_address": "1 if host looks like an IP address",
        "has_suspicious_word": "1 if lure-related keywords appear in the URL",
        "num_subdomains": "Heuristic count of subdomain labels",
        "is_shortener": "1 if host is a known URL shortener",
        "has_at_symbol": "1 if '@' appears (sometimes used to obscure the real host)",
        "has_double_slash_after_protocol": "1 if an extra '//' appears after the scheme",
        "path_length": "Length of URL path segment",
        "query_length": "Length of query string",
    }
    labels = {
        "url_length": "URL length",
        "domain_length": "Domain length",
        "num_dots": "Number of dots",
        "num_hyphens": "Number of hyphens",
        "num_digits": "Number of digits",
        "num_special_chars": "Special characters",
        "uses_https": "Uses HTTPS",
        "has_ip_address": "Contains IP host",
        "has_suspicious_word": "Suspicious keywords",
        "num_subdomains": "Subdomains (est.)",
        "is_shortener": "Shortener domain",
        "has_at_symbol": "'@' in URL",
        "has_double_slash_after_protocol": "Double slash pattern",
        "path_length": "Path length",
        "query_length": "Query length",
    }
    return [
        {
            "key": k,
            "label": labels[k],
            "value": d[k],
            "description": descriptions[k],
        }
        for k in FEATURE_ORDER
    ]
