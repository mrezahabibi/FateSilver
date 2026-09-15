export function installSiteStructuredData() {
  const id = "fatesilver-site-structured-data";

  const existing = document.getElementById(id);
  if (existing) {
    existing.remove();
  }

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://fatesilver.ir/#organization",
        "name": "FateSilver",
        "url": "https://fatesilver.ir/",
        "logo": {
          "@type": "ImageObject",
          "url": "https://fatesilver.ir/images/logo/logo.png"
        }
      },
      {
        "@type": "WebSite",
        "@id": "https://fatesilver.ir/#website",
        "url": "https://fatesilver.ir/",
        "name": "FateSilver",
        "publisher": {
          "@id": "https://fatesilver.ir/#organization"
        },
        "inLanguage": "fa-IR"
      }
    ]
  };

  const script = document.createElement("script");
  script.id = id;
  script.type = "application/ld+json";
  script.textContent = JSON.stringify(schema);

  document.head.appendChild(script);
}
