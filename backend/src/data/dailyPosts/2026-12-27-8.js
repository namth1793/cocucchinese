/** 10 bài viết cho HSK 4 bài 11 đến 20 (giáo trình 3.0), dựng từ data/hsk4Lessons.js. */
const book = require('../hsk4Lessons');
const { posts } = require('../hsk4Kit');

module.exports = {
  posts: posts(book),
  categories: [{ name: book.series, description: 'Mỗi bài trong giáo trình HSK 4 (3.0) có một trang riêng: từ vựng có pinyin, mẫu câu, hội thoại và 8 câu bài tập có đáp án.', numbered: false }]
};
