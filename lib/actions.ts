export type ActionCategory = "Shopping" | "At home" | "Eating out" | "Community";

export type Action = {
  id: string;
  number: string;
  title: string;
  category: ActionCategory;
  short: string;
  tryWhen: string;
  purpose: "prevention" | "scraps-handling";
  steps: string[];
  note: string;
};

export const actions: Action[] = [
  {
    id: "shop-the-fridge",
    number: "01",
    title: "Shop the fridge",
    category: "Shopping",
    short: "Take a quick look before you make a list.",
    tryWhen: "Try this when you’re about to shop or already have ingredients you want to keep in view.",
    purpose: "prevention",
    steps: ["Check the fridge, freezer and pantry.", "Write down what should be used first.", "Build this shop around the meals you already have."],
    note: "A short check can help you avoid buying a second version of something already at home.",
  },
  {
    id: "use-first-spot",
    number: "02",
    title: "Make a Use First spot",
    category: "At home",
    short: "Give the food you want to notice a clear place.",
    tryWhen: "Try this when items are easy to miss on a crowded shelf.",
    purpose: "prevention",
    steps: ["Choose one easy-to-see shelf or basket.", "Put the items you want to remember there.", "When you plan a meal, start with one thing in the spot."],
    note: "Use the spot as a reminder, not a food-safety check. Follow local guidance for storage and handling.",
  },
  {
    id: "plan-a-backup-dinner",
    number: "03",
    title: "Plan a backup dinner",
    category: "At home",
    short: "Keep one flexible meal ready for a plan that changes.",
    tryWhen: "Try this when schedules shift or dinner plans are uncertain.",
    purpose: "prevention",
    steps: ["Pick a simple base you usually keep on hand.", "Choose one or two ingredients that can join it.", "If dinner changes, move those ingredients to another meal."],
    note: "A flexible plan can make a last-minute change feel easier. It does not predict how much food anyone will save.",
  },
  {
    id: "buy-what-youll-use",
    number: "04",
    title: "Buy what you expect to use",
    category: "Shopping",
    short: "Match the amount to the meals and people you are planning for.",
    tryWhen: "Try this before shopping for a meal with a known ingredient list.",
    purpose: "prevention",
    steps: ["List the meals you expect to make.", "Check the amount each recipe needs.", "Choose a pack size that suits your plans, when you can."],
    note: "Plans change. Keep a flexible meal in mind for ingredients that do not fit the original schedule.",
  },
  {
    id: "ask-about-portions",
    number: "05",
    title: "Ask about portion options",
    category: "Eating out",
    short: "Choose a portion that works for you, if options are offered.",
    tryWhen: "Try this when ordering at a place that offers portion options.",
    purpose: "prevention",
    steps: ["Look for different sizes or sides on the menu.", "Ask what portion options are available.", "If plans change, ask whether food can be packed to take away."],
    note: "Options vary by place. A simple question is enough; there is no single right portion for everyone.",
  },
  {
    id: "check-local-scraps",
    number: "06",
    title: "Check local scraps guidance",
    category: "Community",
    short: "Find out what your local program accepts.",
    tryWhen: "Try this after food is no longer planned for use and you need local scraps instructions.",
    purpose: "scraps-handling",
    steps: ["Open your city or waste service website.", "Check its list for food scraps and liners.", "Save the instructions somewhere easy to find."],
    note: "This is scraps handling after the fact, not prevention. Collection rules differ by location, so use the instructions from your local service.",
  },
];
