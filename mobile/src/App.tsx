import { useEffect, useState } from "react";
import { api } from "./data";
import { NavProvider, useNav, type Route } from "./nav";
import { Alerts } from "./screens/Alerts";
import { Assistant } from "./screens/Assistant";
import { Auth } from "./screens/Auth";
import { Home } from "./screens/Home";
import { ListingEdit } from "./screens/ListingEdit";
import { Listings } from "./screens/Listings";
import { Menu } from "./screens/Menu";
import { Orders } from "./screens/Orders";
import { Plan } from "./screens/Plan";
import { Questions } from "./screens/Questions";
import { Queue } from "./screens/Queue";
import { Settings } from "./screens/Settings";
import { Stores } from "./screens/Stores";
import { Summary } from "./screens/Summary";
import { ShopProvider } from "./shop";
import { BottomBar } from "./ui/BottomBar";
import { Button, Failed, Loading, Toaster } from "./ui/kit";

function CurrentScreen({ route }: { route: Route }) {
  switch (route.name) {
    case "home": return <Home />;
    case "queue": return <Queue draft={route.draft} />;
    case "listings": return <Listings />;
    case "listing": return <ListingEdit id={route.id} />;
    case "questions": return <Questions />;
    case "menu": return <Menu />;
    case "orders": return <Orders />;
    case "alerts": return <Alerts />;
    case "summary": return <Summary />;
    case "assistant": return <Assistant />;
    case "stores": return <Stores />;
    case "plan": return <Plan />;
    case "settings": return <Settings />;
  }
}

function Panel() {
  const { route } = useNav();
  return (
    <>
      <CurrentScreen key={"id" in route ? `${route.name}-${route.id}` : route.name} route={route} />
      <BottomBar />
    </>
  );
}

export function App() {
  const [signedIn, setSignedIn] = useState<boolean>();

  useEffect(() => {
    const stop = api.auth.onChange(setSignedIn);
    void api.auth.hasSession().then(setSignedIn);
    return stop;
  }, []);

  return (
    <Toaster>
      {signedIn === undefined ? (
        <Loading />
      ) : signedIn ? (
        <NavProvider>
          <ShopProvider
            waiting={<Loading />}
            failed={(retry) => (
              <Failed retry={retry}>
                <Button look="secondary" onClick={() => void api.auth.signOut()}>Çıkış yap</Button>
              </Failed>
            )}
          >
            <Panel />
          </ShopProvider>
        </NavProvider>
      ) : (
        <Auth />
      )}
    </Toaster>
  );
}
