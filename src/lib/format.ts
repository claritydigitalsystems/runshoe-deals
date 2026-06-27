/** Format a number as a USD price string, e.g. 129.95 -> "$129.95". */
export function usd(amount: number): string {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

/** Human label for a product gender value. */
export function genderLabel(gender: "men" | "women" | "unisex"): string {
  return gender === "men" ? "Men's" : gender === "women" ? "Women's" : "Unisex";
}
