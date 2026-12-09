import "react-native-url-polyfill/auto";

import {
  Account,
  Avatars,
  Client,
  Storage,
} from "react-native-appwrite";

const client = new Client()
  .setEndpoint("https://nyc.cloud.appwrite.io/v1")
  .setProject("6b188e9c00018446c15d")
  .setPlatform("com.luandeson.bolodelivery");

export const account = new Account(client);

export const avatars = new Avatars(client);

export const storage = new Storage(client);

export const PROFILE_PHOTOS_BUCKET_ID = "6b18b487000e3918d5df";

export { client };