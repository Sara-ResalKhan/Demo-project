export function getLighthouseUrl(cid: string): string {
  return `https://gateway.lighthouse.storage/ipfs/${cid}`;
}

export function getGatewayUrls(cid: string): string[] {
  return [
    `https://gateway.lighthouse.storage/ipfs/${cid}`,
    `https://gateway.pinata.cloud/ipfs/${cid}`,
    `https://ipfs.io/ipfs/${cid}`,
  ];
}