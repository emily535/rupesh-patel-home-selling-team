export default {
  layout: "post.njk",
  permalink: (data) => (data.draft ? false : `/blog/${data.page.fileSlug}/`),
  eleventyExcludeFromCollections: false,
  eleventyComputed: {
    metaTitle: (d) => (d.seo && d.seo.metaTitle) || `${d.title} | Rupesh Patel`,
    metaDescription: (d) => (d.seo && d.seo.metaDescription) || d.answer || d.description,
    headExtra: (d) => {
      const url = "https://rupeshpatelhomesellingteam.com" + d.page.url;
      const j = {
        "@context": "https://schema.org", "@type": "BlogPosting",
        headline: d.title, description: d.answer || d.description || "",
        datePublished: new Date(d.page.date).toISOString().slice(0, 10),
        author: { "@type": "Person", name: "Rupesh Patel", url: "https://rupeshpatelhomesellingteam.com/about/" },
        publisher: { "@type": "RealEstateAgent", name: "Rupesh Patel Home Selling Team | eXp Realty" },
        mainEntityOfPage: url
      };
      if (d.image) j.image = "https://rupeshpatelhomesellingteam.com" + d.image;
      const b = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://rupeshpatelhomesellingteam.com/" },
        { "@type": "ListItem", position: 2, name: "Blog", item: "https://rupeshpatelhomesellingteam.com/blog/" },
        { "@type": "ListItem", position: 3, name: d.title, item: url } ] };
      return `<script type="application/ld+json">${JSON.stringify(j)}</script><script type="application/ld+json">${JSON.stringify(b)}</script>`;
    }
  }
};
