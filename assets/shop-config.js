/* Cambridge Algae shop config. Display only: the checkout always charges the
   price held server-side. No secrets here: this file is public. */
window.CA_SHOP = {
  apiBase: "https://tvbfpwfczmpihvfqxaqg.supabase.co/functions/v1",
  // Stripe publishable key (live). Public by design; not a secret.
  stripePublishableKey: "pk_live_51UkII3H4DkteRKEnMBDMScfEpMkkHs3Sunr7kkWCvmhTlxGrJZtMeoC9GOQw3OlW5LlWCaJdFWDryRGs54k9s92p00pP2psAIc",
  postage: 3.80,
  maxQty: 5,
  ebayUrl: "https://www.ebay.co.uk/usr/cambridge_algae",
  whatsappUrl: "https://chat.whatsapp.com/JZwjDYZQZip9RZlPfwoXPS?s=qs&p=i&iam=2",
  // Photos: originals from Drive > Cambridge Algae > Product Pics (SS, S1, S2, N1, N2 lead shots).
  // backupLink: Stripe Payment Link URL, filled in once created in Stripe.
  products: [
    {
      sku: "CA-KIT", group: "cultures", name: "Live Spirulina Culture Kit", size: "Kit", price: 19.00, gift: true,
      desc: "Live 10x concentrated culture, nutrient feed and step-by-step grow instructions.",
      image: "assets/products/ca-kit.jpg", alt: "Cambridge Algae Spirulina Starter Pack: live culture pouch, 60 g dry nutrients and grow instructions", backupLink: ""
    },
    {
      sku: "CA-C100", group: "cultures", name: "Live Spirulina Culture", size: "100 ml", price: 11.00, gift: true,
      desc: "Live spirulina, 10x concentrated. Grown in Cambridge. Full instructions included.",
      image: "assets/products/ca-c100.jpg", alt: "Cambridge Algae 100 ml live spirulina culture pouch", backupLink: ""
    },
    {
      sku: "CA-C300", group: "cultures", name: "Live Spirulina Culture, Large", size: "300 ml", price: 19.00, gift: true,
      desc: "Live spirulina, 10x concentrated. Grown in Cambridge. Full instructions included.",
      image: "assets/products/ca-c300.jpg", alt: "Cambridge Algae live spirulina culture pouches", backupLink: ""
    },
    {
      sku: "CA-N60", group: "nutrients", name: "Nutrient Media", size: "60 g", price: 8.00, gift: true,
      desc: "Zarrouk's formula nutrient and pH buffer for growing spirulina.",
      image: "assets/products/ca-n60.jpg", alt: "Cambridge Algae 60 g spirulina dry nutrients pack", backupLink: ""
    },
    {
      sku: "CA-N240", group: "nutrients", name: "Nutrient Media, Large", size: "240 g", price: 19.00, gift: true,
      desc: "Zarrouk's formula nutrient and pH buffer for growing spirulina.",
      image: "assets/products/ca-n240.jpg", alt: "Cambridge Algae spirulina dry nutrients packs", backupLink: ""
    }
  ]
};
