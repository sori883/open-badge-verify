import { base58btc } from 'multiformats/bases/base58';

export function decodePublicKey (proofValue: string) {
  const decoded = base58btc.decode(proofValue);
  // プレフィックス削除する
  const publicKey = decoded.slice(2);
  return publicKey;
}