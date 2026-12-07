/* Cambridge Algae shop config. Display only: the checkout always charges the
   price held server-side. No secrets here: this file is public. */
window.CA_SHOP = {
  apiBase: "https://tvbfpwfczmpihvfqxaqg.supabase.co/functions/v1",
  // [SET in Phase 1] Stripe publishable key (pk_test_... then pk_live_...). Public by design; not a secret.
  stripePublishableKey: "",
  postage: 3.80,
  maxQty: 5,
  ebayUrl: "https://www.ebay.co.uk/usr/cambridge_algae",
  whatsappUrl: "https://chat.whatsapp.com/JZwjDYZQZip9RZlPfwoXPS?s=qs&p=i&iam=2",
  // [PHOTO] Each image is a placeholder until the original eBay listing photos are added.
  // backupLink: Stripe Payment Link URL, filled in once created in Stripe.
  products: [
    {
      sku: "CA-KIT", group: "cultures", name: "Live Spirulina Culture Kit", size: "Kit", price: 19.00, gift: true,
      desc: "Live 10x concentrated culture, nutrient feed and step-by-step grow instructions.",
      image: "product.jpg", alt: "Cambridge Algae live spirulina culture kit", backupLink: ""
    },
    {
      sku: "CA-C100", group: "cultures", name: "Live Spirulina Culture", size: "100 ml", price: 11.00, gift: true,
      desc: "Live spirulina, 10x concentrated. Grown in Cambridge. Full instructions included.",
      image: "product.jpg", alt: "100 ml live spirulina culture", backupLink: ""
    },
    {
      sku: "CA-C300", group: "cultures", name: "Live Spirulina Culture, Large", size: "300 ml", price: 19.00, gift: true,
      desc: "Live spirulina, 10x concentrated. Grown in Cambridge. Full instructions included.",
      image: "product.jpg", alt: "300 ml live spirulina culture", backupLink: ""
    },
    {
      sku: "CA-N60", group: "nutrients", name: "Nutrient Media", size: "60 g", price: 8.00, gift: true,
      desc: "Zarrouk's formula nutrient and pH buffer for growing spirulina.",
      image: "product.jpg", alt: "60 g spirulina nutrient media", backupLink: ""
    },
    {
      sku: "CA-N240", group: "nutrients", name: "Nutrient Media, Large", size: "240 g", price: 19.00, gift: true,
      desc: "Zarrouk's formula nutrient and pH buffer for growing spirulina.",
      image: "product.jpg", alt: "240 g spirulina nutrient media", backupLink: ""
    }
  ]
};
