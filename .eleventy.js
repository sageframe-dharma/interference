module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy('public/css');
  eleventyConfig.addPassthroughCopy('public/js');
  eleventyConfig.addPassthroughCopy('public/img');
  eleventyConfig.addPassthroughCopy('public/favicon.svg');
  eleventyConfig.addPassthroughCopy('public/_headers');

  return {
    templateFormats: ['njk'],
    dir: {
      input: 'public',
      output: '_site',
    },
  };
};
