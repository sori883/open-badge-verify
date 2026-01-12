import { base58btc } from 'multiformats/bases/base58';

export function decodeProof (proofValue: string) {
  const decoded = base58btc.decode(proofValue);
  return decoded;
}