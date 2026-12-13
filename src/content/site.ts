// DRAFT COPY: edit freely. Nothing here is a business claim until the owner approves it.
export const SITE = {
  headline: ["Coffee roasted slow.", "Pastries baked early."],
  intro: "A specialty coffee house and bakery. Order ahead and collect it when it's ready.",
  story: "We keep the menu short and make each thing properly: espresso pulled to taste, pastries laminated by hand, brunch cooked to order.",
  principles: [
    { title: "Small menu", body: "Fewer items, made well, so nothing sits waiting." },
    { title: "Sourced with care", body: "Beans and ingredients are chosen for flavor first." },
    { title: "Made to order", body: "Drinks and brunch are prepared when you order them." },
  ],
};
export type Testimonial = { quote: string; author: string; source?: string };
// Add real guest reviews or press quotes here. The section stays hidden while this list is empty.
export const testimonials: Testimonial[] = [];

// PLACEHOLDER CONTACT DETAILS: replace with the real ones before launch.
export const CONTACT = {
  address: "Plot 14, Block C, Latifabad Unit 7, Hyderabad, Sindh",
  phone: "+92 300 1234567",
  email: "hello@anshascafe.pk",
  instagram: "@anshascafe",
};
