export function didToUrl(did: string): string {
  if (!did.startsWith('did:web:')) {
    throw new Error('Not a did:web DID');
  }
  
  // "did:web:" を削除
  const path = did.substring(8);
  
  // コロンで分割
  const parts = path.split(':');
  
  // 最初の部分がドメイン
  const domain = parts[0];
  
  // 残りがパス
  const pathParts = parts.slice(1);
  
  let url: string;
  
  if (pathParts.length === 0) {
    // パスがない場合: /.well-known/did.json
    url = `https://${domain}/.well-known/did.json`;
  } else {
    // パスがある場合: /path/to/resource/did.json
    const fullPath = pathParts.join('/');
    url = `https://${domain}/${fullPath}/did.json`;
  }
  
  return url;
}