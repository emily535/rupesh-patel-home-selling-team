export default {
  layout: "post.njk",
  permalink: (data) => (data.draft ? false : `/blog/${data.page.fileSlug}/`),
  eleventyExcludeFromCollections: false,
  eleventyComputed: {
    ogImage: (d) => d.ogImage || (d.image ? d.image.replace("/assets/img/", "") : undefined),
    metaTitle: (d) => (d.seo && d.seo.metaTitle) || `${d.title} | Rupesh Patel`,
    metaDescription: (d) => (d.seo && d.seo.metaDescription) || d.answer || d.description,
    headExtra: (d) => {
      const url = "https://rupeshpatelhomesellingteam.com" + d.page.url;
      const j = {
        "@context": "https://schema.org", "@type": "BlogPosting",
        headline: d.title, description: d.answer || d.description || "",
        datePublished: new Date(d.page.date).toISOString().slice(0, 10),
        author: { "@id": "https://rupeshpatelhomesellingteam.com/#rupesh" },
        publisher: { "@id": "https://rupeshpatelhomesellingteam.com/#agent" },
        isPartOf: { "@id": "https://rupeshpatelhomesellingteam.com/#website" },
        dateModified: new Date(d.updated || d.page.date).toISOString().slice(0, 10),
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
