// Update just the interface part
export interface Video {
  id: string;              
  title: string;           
  description: string;     
  ipfsCID: string;        
  thumbnailCID?: string;  
  price: number;          
  creator: string;        
  creatorAddress: string; 
  views: number;          
  category: string;       
  tags: string[];         
  duration: number;       
  uploadedAt: number;     
  blockchainContentId?: number;  // Add this line!
}
