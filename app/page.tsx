import {
  chatGPTSignInPath,
  chatGPTSignOutPath,
  getChatGPTUser,
} from "./chatgpt-auth";
import OwnerHome from "./owner";
import Gallery from "./gallery";
export const dynamic = "force-dynamic";
export default function Page() {
  return <Home />;
}
async function Home() {
  const loggedIn = await getChatGPTUser();
  if (loggedIn) {
    return <OwnerHome signOut={chatGPTSignOutPath("/")} />;
  }
  return <Gallery signIn={chatGPTSignInPath("/")} />;
}
