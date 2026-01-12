import { loadiTxt } from './feature/loadiTXt';
import { didToUrl } from './feature/didtoUrl';
import { decodePublicKey } from './feature/decodePublicKey';
import { decodeProof } from './feature/decodeProof';
import jsonld from 'jsonld';
import * as ed from '@noble/ed25519';
import { createHash } from 'crypto';
import { sha512 } from '@noble/hashes/sha2.js';

/**
 * ①PNGから情報を取得する
 */
// pngのiTXtをパースしてOpenBadgeの情報を取得
const badgeContext = loadiTxt('./aws-certified-advanced-networking-specialty.png');

/**
 * ②取得した情報をもとに、公開鍵を取得する
 */
// 公開鍵を取得するIDをURL形式に変換する
const didUrl = didToUrl(badgeContext.issuer.id);

// URLにアクセスして公開鍵を取得する
const response = await fetch(didUrl);
const didDocument = await response.json();


/**
 * ③署名を検証するためにデータ整理
 */

// 公開鍵をデコードする
const publicKey = decodePublicKey(didDocument.verificationMethod[0].publicKeyMultibase);
// バッジ情報 > proofValue（検証する値）をデコードする
const proofValue = decodeProof(badgeContext.proof[0].proofValue)

// badge情報からbadge > proofを除いたスキーマを取得
const badgeContextWithoutProof = { ...badgeContext };
delete badgeContextWithoutProof.proof;

// badgeContext > proof と @contextを結合させる
const proofAndContext = {
  '@context': badgeContextWithoutProof['@context'],
  ...badgeContext.proof[0]
};
// ↑からproof > proofValueだけ削除する
delete proofAndContext.proofValue;

// proof+@contextをハッシュ化
const hashProof = await jsonld.canonize(proofAndContext, {
  algorithm: 'URDNA2015',
  format: 'application/n-quads'
});

// バッジ情報からproofを除いた値をハッシュ化
const hashBadge = await jsonld.canonize(badgeContextWithoutProof, {
  algorithm: 'URDNA2015',
  format: 'application/n-quads'
});

// 合体させる
// 順番厳守！
const h1 = createHash('sha256').update(hashProof).digest();
const h2 = createHash('sha256').update(hashBadge).digest();
const data = Buffer.concat([h1, h2]);

// sha512を使えるようにする
ed.hashes.sha512 = sha512;
const isValid = ed.verify(proofValue, data, publicKey);

if (isValid) {
  console.log('✅ 署名検証成功！このバッジは有効です');
} else {
  console.log('❌ 署名検証失敗！このバッジは無効です');
}