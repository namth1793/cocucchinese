/**
 * File HTML gốc của mục "Ôn đề trước khi thi", nạp sẵn vào web (services/lessonFiles.js), mỗi file 1 lần.
 * Giống data/lessonFiles.js: file nặng nên không nằm trong kho code, `url` trỏ tới một commit cố định, chỉ nhận khi đúng `sha256`.
 */
const COMMIT = 'a403e67a3dcc4166155557c8fd62d25b9d129e88';
const SHA = {
  'on-hsk3-de1': '41aa6209d1c1b2fb4c6c75947908ab6db67ea2c742a04abd7874d9823785e28d',
  'on-hsk3-de2': 'fbe66674ba490fd05a7f37197095b3b5bfe4b9377378017d6fd8045a9c7b440c',
  'on-hsk3-de3': '1ff45f5605138536b3ed1bb8d0e27e4b5ea09f03dcc5f71464f53582b0ace2ac',
  'on-hsk3-de4': '6c9de6b676f04cf033c3311d9ee989bca82b59ee93c84df581a029648ba4e002',
  'on-hsk3-de5': '4332c35361e77a6a71a7c9775f5040d5a314b7605ab7c731e19b53a1ec022ccf',
  'on-hsk3-de6': '21e600ea57ce46a7ce41a57a4b256d13247d8ecbcc59c4564f161b4d73226057',
  'on-hsk3-de7': '8072dca8822fed0ca69685b4d0df5c7c4c3d1be9845b9fae10e3f4ef3a39ee52',
  'on-hsk3-de8': '80f1fc37e0c43c8f157508420a0b5adabfdf0fa8d06e4daf2289806600a289f7',
  'on-hsk3-de9': '84e034754a640988d8b7b74a395dd8f245f9bf497760c712b2fd5391f5466a15',
  'on-hsk3-de10': 'cdb26a820db22eca9f22bd083b30b5a804f3ebc06d5ea5986d9d76a338c72a7d',
  'on-hsk4-de1': '06716d0429bc396ff962679152933161321e4cbe6eccece78aaba3e09125365f',
  'on-hsk4-de2': 'e4377c8536cf99c0dcc1960bc2bab14c25c9e74ca60b83f7b219cf58aef7bc7e',
  'on-hsk4-de3': 'b25912c614ac57853bd2165981ec136b4131bbf6d8b1a2d8318612cf4cd09b73',
  'on-hsk4-de4': 'a581d3738791372847c58cdfe5354d1e148309448da10939e3b8f0b3cb8707f1',
  'on-hsk4-de5': '75f98c423ad1ca7801f35d64b051905681a9444a11f0f1e84cb1108952b6f9e2',
  'on-hsk4-de6': '960655d50f675ed868c93a226af03c0f5fe674e5e18343fc8cebda9e50864307',
  'on-hsk4-de7': '7b2d23069cb94835baa7b1aabb9021fead84e2dd471bf0e1a1cfc39824a2b060',
  'on-hsk4-de8': '7ad4fcd09965488e903f709c6edcbde9c40e97d0c21266efa1df9d1c28670ba6',
  'on-hsk4-de9': '0ec23a70bc7b9235302c52c2b4c7107dc2780eb06660ff46e7e21d3b6afdc59f',
  'on-hsk4-de10': 'e156bba7f000e61b2abfe4d5f273ea57a27bd918cd73762d493c4a22801d2386',
  'on-hsk6-de1': '14c66966ce5dce3e05ae841be1cfa9f10bce84aef6694fd6f37ea23e7e4c2ffc',
  'on-hsk6-de2': '603198b869f45c119af0d148834e1d8c57c438a78b919e734fc9e16418cffdd8',
  'on-hsk6-de3': '72651c031b0605344ef4f18a6274774ab98a1abf6329649d3e66b93b1f832c43',
  'on-hsk6-de4': '1057813a91325f10fdbfa9f5e0ca332bce6c52dbe83a7435a962b008adfdb1bb',
  'on-hsk6-de5': '88fe0452ef0ee8347294c1a3829b7d7347fc8eafb35fce03bf5b4409b7e6e190'
};
const review = (level, n, title, original) => {
  const key = `on-hsk${level}-de${n}`;
  return {
    key: `${key}-v1`, fileName: original, sha256: SHA[key],
    url: `https://raw.githubusercontent.com/namth1793/cocucchinese/${COMMIT}/lesson-files/${key}.html.gz`,
    exam: { id: key, title, examLevel: `hsk-${level}`, order: 1000 + level * 100 + n }
  };
};
const pad = (n) => String(n).padStart(2, '0');
const range = (n) => Array.from({ length: n }, (_, i) => i + 1);

module.exports = [
  ...[3, 4].flatMap((level) => range(10).map((n) => review(level, n, `HSK ${level} – Đề số ${n}`, `HSK${level}_DE_${pad(n)}.html`))),
  ...range(5).map((n) => review(6, n, `HSK 6 – Đề mô phỏng ${n}`, `HSK6_MoPhong${n}.html`))
];
