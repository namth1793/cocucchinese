/** 15 bài viết cho 15 bài Easy Steps to Chinese 1, dựng từ data/easySteps1.js. */
const book = require('../easySteps1');
const { posts } = require('../easyStepsKit');

module.exports = {
  posts: posts(book),
  categories: [{ name: book.series, description: 'Mỗi bài trong sách Easy Steps to Chinese 1 có một trang riêng: từ vựng có pinyin, mẫu câu, hội thoại và 8 câu bài tập có đáp án.', numbered: false }]
};
