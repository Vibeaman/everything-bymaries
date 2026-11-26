type SearchProduct = { name: string; description: string; category: string };
type SearchCategory = { slug: string; name: string };

export function filterCatalog<T extends SearchProduct>(products: T[], categories: SearchCategory[], query: string, category?: string): T[] {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return products.filter((product) => {
    if (category && product.category !== category) return false;
    const categoryName = categories.find((item) => item.slug === product.category)?.name ?? product.category;
    const text = `${product.name} ${product.description} ${categoryName}`.toLocaleLowerCase();
    return terms.every((term) => text.includes(term));
  });
}