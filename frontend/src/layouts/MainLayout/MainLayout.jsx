import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../../components/Sidebar/Sidebar.jsx";
import Footer from "../../components/Footer/Footer.jsx";
import Drawer from "../../components/Drawer/Drawer.jsx";
import SearchPanel from "../../components/SearchPanel/SearchPanel.jsx";
import NotificationsPanel from "../../components/NotificationsPanel/NotificationsPanel.jsx";

import CreatePostModal from "../../components/CreatePostModal/CreatePostModal.jsx";

import styles from "./MainLayout.module.scss";

function MainLayout() {
  const [activePanel, setActivePanel] = useState(null);
  const [postsVersion, setPostsVersion] = useState(0);

  function togglePanel(panel) {
    setActivePanel((previous) =>
      previous === panel ? null : panel
    );
  }

  function closePanel() {
    setActivePanel(null);
  }

  function refreshPosts() {
    setPostsVersion((previous) => previous + 1);
  }

  return (
    <div className={styles.layout}>
      <Sidebar
        activePanel={activePanel}
        onPanelChange={setActivePanel}
      />

      <main className={styles.main}>
        <Outlet
          context={{
            postsVersion,
            refreshPosts,
          }}
        />
      </main>

      <Footer
        onSearch={() => togglePanel("search")}
        onNotifications={() => togglePanel("notifications")}
        onCreate={() => togglePanel("create")}
      />

      {activePanel === "search" && (
        <Drawer title="Search" variant="search" onClose={closePanel}>
          <SearchPanel onClose={closePanel} />
        </Drawer>
      )}

      {activePanel === "notifications" && (
        <Drawer
          title="Notifications"
          onClose={closePanel}
        >
          <NotificationsPanel onClose={closePanel} />
        </Drawer>
      )}

      {activePanel === "create" && (
        <CreatePostModal
          onClose={closePanel}
          onCreated={refreshPosts}
        />
      )}
    </div>
  );
}

export default MainLayout;
