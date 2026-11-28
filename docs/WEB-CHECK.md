# WEB CHECK

## Endpoint

- Method: `POST`
- Path: `/api/check/web`
- Body: `{ "query": "example.com" }`

The endpoint accepts a domain name or an HTTP/HTTPS URL and extracts its hostname. It does not open the submitted website or download its content.

## Current checks

The API queries Cloudflare DNS-over-HTTPS for:

- `A` and `AAAA`: observed address records
- `MX`: published mail exchangers
- `TXT`: text records, including SPF when present
- `_dmarc.<domain> TXT`: DMARC policy when present

Responses include the normalized domain, check timestamp, DNS source, observed answers, a small summary and explicit limitations.

The API also queries the public RDAP aggregator at `rdap.org` for registration metadata where available. It may return the registrar, registration/update/expiration dates, domain status and nameservers. Some registries redact or omit these fields, and RDAP availability can vary by TLD.

The API queries the public Certificate Transparency search service `crt.sh` for certificates logged for the requested domain. It returns a bounded, deduplicated sample of certificate names, issuers and validity dates. This is historical/public CT evidence, not a live TLS handshake and not proof that a certificate is currently served by the website. Provider failures are reported as unavailable.

## Input restrictions

- Only HTTP and HTTPS URL schemes are accepted when a URL is supplied.
- User information, passwords and custom ports are rejected.
- Local hostnames and common internal suffixes are rejected.
- Literal IPv4 addresses are rejected; the feature is designed for domain names.

## Interpretation

DNS records are technical observations, not a trust verdict. A missing A/AAAA, MX, SPF or DMARC record can be normal depending on the domain's purpose and configuration. The current endpoint does not determine whether a site is fraudulent, safe, compromised or reputable.

## Not implemented yet

- Live TLS certificate inspection and hostname/chain verification
- Phishing and malware reputation feeds
- Website content analysis
- Historical DNS
- Risk score

These checks must be added only with clear source attribution, timestamps, rate limits and documented limitations.
