import extract from 'png-chunks-extract';
import { readFileSync } from 'fs';

export function loadiTxt (filePath: string) {
  const buffer = readFileSync(filePath);
  const chunks = extract(buffer);

  // iTXt をフィルタリング
  const textChunks = chunks.filter(chunk => chunk.name === 'iTXt');
  let json;

  // iTXtチャンクからopenbadgesキーを探す
  for (const chunk of textChunks) {
    const data = chunk.data;

    // @see: https://www.setsuki.com/hsp/ext/chunk/iTXt.htm
    // iTXtチャンクの構造:
    // - キーワード (null終端文字列)
    // - 圧縮フラグ (1バイト)
    // - 圧縮メソッド (1バイト)
    // - 言語タグ (null終端文字列)
    // - 翻訳されたキーワード (null終端文字列)
    // - テキスト (残りのバイト)

    // 最初のnull終端文字列（キーワード）を取得
    let keywordEnd = 0;
    while (keywordEnd < data.length && data[keywordEnd] !== 0) {
      keywordEnd++;
    }
    const keyword = Buffer.from(data.slice(0, keywordEnd)).toString('utf-8');

    if (keyword === 'openbadgecredential') {

      // 圧縮フラグと圧縮メソッドをスキップ
      const compressionFlag = data[keywordEnd + 1];
      const compressionMethod = data[keywordEnd + 2];

      // 言語タグを取得
      let languageTagStart = keywordEnd + 3; // キーワードからnull,圧縮フラグ、メソッドをスキップした値
      let languageTagEnd = languageTagStart;
      // 0を見つけるまで繰り返し
      while (languageTagEnd < data.length && data[languageTagEnd] !== 0) {
        languageTagEnd++;
      }

      // 翻訳されたキーワードを取得
      let translatedKeywordStart = languageTagEnd + 1;
      let translatedKeywordEnd = translatedKeywordStart;
      // 0を見つけるまで繰り返し
      while (translatedKeywordEnd < data.length && data[translatedKeywordEnd] !== 0) {
        translatedKeywordEnd++;
      }

      // テキストデータを取得
      const textData = data.slice(translatedKeywordEnd + 1);
      const text = Buffer.from(textData).toString('utf-8');

      json = JSON.parse(text);
    }
  }

  return json;
}

