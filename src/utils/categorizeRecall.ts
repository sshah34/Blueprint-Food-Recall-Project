//the api only gives two broad categories (Food and Meat & Poultry) so every filter and chart that used them was almost useless
//this works out a more specific food type from the product name instead

//each rule has the food type and the words in the product name that point to it, the first rule that matches wins
//the order matters, for example "peanut butter" has to match Nuts & Seeds before it can match Dairy because of the word butter
const RULES: { type: string; pattern: RegExp }[] = [
    { type: "Infant & Baby Foods", pattern: /\b(infants?|formula|toddlers?|baby (food|formula|cereal|snacks?|puffs?))\b/ },
    { type: "Dietary Supplements", pattern: /\b(supplements?|vitamins?|capsules?|tablets?|probiotics?|kratom|herbal|collagen|melatonin|multivitamin|dietary)\b/ },
    { type: "Prepared Meals", pattern: /\b(meals?|dinners?|lunch|burritos?|sandwich(es)?|pizzas?|soups?|entrees?|dumplings?|tamales?|enchiladas?|lasagna|casseroles?|sushi|tacos?|stews?|ramen|skillets?|quesadillas?|empanadas?|pot pies?|salad kits?|bowls?)\b/ },
    { type: "Seafood", pattern: /\b(fish|salmon|tuna|shrimps?|prawns?|crabs?|lobsters?|oysters?|clams?|mussels?|scallops?|cod|tilapia|seafood|sardines?|anchov(y|ies)|caviar|squid|octopus|eels?|haddock|catfish|trout|herring|mackerel|swordfish|snapper|pollock|surimi|roe|crawfish)\b/ },
    { type: "Meat & Poultry", pattern: /\b(beef|pork|chicken|turkey|duck|sausages?|bacon|ham|jerky|steaks?|meats?|poultry|lamb|veal|salami|pepperoni|brisket|ribs?|patty|patties|bologna|prosciutto|meatballs?|hot dogs?|corn dogs?|franks?|frankfurters?|carnitas|pastrami|bratwurst|kielbasa|chorizo|mortadella)\b/ },
    { type: "Bakery & Sweets", pattern: /\b(cookies?|cakes?|breads?|bagels?|muffins?|brownies?|pastr(y|ies)|donuts?|doughnuts?|candy|candies|chocolates?|gumm(y|ies)|desserts?|pies?|tarts?|waffles?|pancakes?|croissants?|buns?|rolls?|cupcakes?|confection(s|ery)?|lollipops?|caramels?|fudge|truffles?|marshmallows?|licorice|sweets?|biscuits?|scones?|danish)\b/ },
    { type: "Nuts & Seeds", pattern: /\b(peanuts?|almonds?|cashews?|pecans?|walnuts?|pistachios?|hazelnuts?|macadamias?|nuts?|seeds?|tahini|sesame|trail mix)\b/ },
    { type: "Dairy & Eggs", pattern: /\b(milk|cheeses?|yogurts?|yoghurts?|butter|cream|dairy|kefir|eggs?|ghee|whey|custard|ice cream|gelato)\b/ },
    { type: "Sauces & Spices", pattern: /\b(sauces?|dressings?|salsa|dips?|hummus|ketchup|mustard|mayo|mayonnaise|vinegar|oils?|syrups?|honey|jams?|jellies|jelly|spreads?|seasonings?|spices?|salt|cinnamon|turmeric|paprika|cumin|marinades?|broth|stock|pepper|powder|extract|flavou?ring|condiments?|pesto|guacamole)\b/ },
    { type: "Beverages", pattern: /\b(juices?|water|teas?|coffee|sodas?|drinks?|beverages?|smoothies?|kombucha|energy|beers?|wines?|ciders?|lemonade|cocktails?|latte|shakes?)\b/ },
    { type: "Snacks & Grains", pattern: /\b(chips|crisps|popcorn|pretzels?|crackers?|granola|snacks?|cereals?|oats?|oatmeal|rice|pasta|noodles?|flour|grains?|quinoa|tortillas?|bars?|breadcrumbs|crumbs|cornmeal|wheat)\b/ },
    { type: "Fruits & Vegetables", pattern: /\b(fruits?|vegetables?|veggies?|produce|apples?|bananas?|berr(y|ies)|strawberr(y|ies)|blueberr(y|ies)|raspberr(y|ies)|cantaloupes?|melons?|watermelons?|grapes?|lettuce|spinach|salads?|kale|cabbage|cucumbers?|tomato(es)?|onions?|garlic|mushrooms?|sprouts?|carrots?|celery|broccoli|cauliflower|avocados?|mangos?|mangoes|peach(es)?|pears?|citrus|limes?|lemons?|oranges?|herbs?|cilantro|parsley|basil|potato(es)?|beans?|squash|corn|peas|leeks?|radish(es)?|beets?|pineapples?|papayas?|coconuts?|figs?|cherr(y|ies)|plums?|olives?|pickles?|kimchi|sauerkraut|greens|arugula|asparagus|zucchini|eggplant|jalape(n|ñ)os?|chiles?|peppers)\b/ }
];

//pet food is checked first and also reads the reason, because the product name often doesn't say it (for example "Freeze Dried Chicken Hearts")
//hot dogs are removed from the text first so they aren't mistaken for dog food
const PET_PATTERN = /\b(pets?|dogs?|cats?|canine|feline|kibble|animal feed|livestock|horses?|equine|hay|cattle)\b/;

//returns the food type of a recall as a one item array, so it fits the categories field the rest of the app already uses
export function categorizeRecall(product: string, reason: string, agency: string): string[] {
    const petText = `${product} ${reason}`.toLowerCase().replace(/\b(hot|corn) dogs?\b/g, " ");
    if (PET_PATTERN.test(petText)) {
        return ["Pet Food & Animal Feed"];
    }

    const productText = product.toLowerCase();
    for (const rule of RULES) {
        if (rule.pattern.test(productText)) {
            return [rule.type];
        }
    }

    //nothing matched, USDA only handles meat poultry and eggs so those recalls stay Meat & Poultry
    return [agency === "USDA" ? "Meat & Poultry" : "Other Foods"];
}
