import lighthouse from "@lighthouse-web3/sdk";
import dotenv from "dotenv";

dotenv.config();//Reads your .env file and makes variables available

const apiKey = process.env.LIGHTHOUSE_API_KEY;//Grabs your secret Lighthouse API key from the environment variables (this proves you're authorized to upload)

//UPLOAD VIDEO FILE
async function uploadVideo(filePath) {
  try {
    console.log(`n Uploading: ${filePath}...`);
    //basic upload
    const uploadResponse = await lighthouse.upload(filePath, apiKey);

    console.log("video uploaded successfully!!!");
    console.log("File Name:", uploadResponse.data.Name);
    console.log("IPFS Hash (CID)", uploadResponse.data.Hash);
    console.log("Size:", uploadResponse.data.Size);

    //construct gateway URL
    const gatewayURL = `https://gateway.lighthouse.storage/ipfs/ ${uploadResponse.data.Hash}`;
    console.log("Access your video at:", gatewayURL);

    return uploadResponse.data;
  } catch (error) {
    console.error("Upload failed:", error.message);
    throw error;
  }
}
//get filename from command line
const filePath = process.argv[2];

if (!filePath) {
  console.error("Please provide a file path!");
  console.log("Usage: node upload-single.js ./videos/your-video.mp4");
  process.exit(1);
}

//example usage
uploadVideo(filePath);
