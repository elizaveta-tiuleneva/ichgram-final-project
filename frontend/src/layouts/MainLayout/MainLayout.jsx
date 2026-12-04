import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../../components/Sidebar/Sidebar.jsx";
import Footer from "../../components/Footer/Footer.jsx";
import Drawer from "../../components/Drawer/Drawer.jsx";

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
        <Drawer title="Search" onClose={closePanel}>
          <div className={styles.panelContent}>
            <input
              type="search"
              placeholder="Search"
              aria-label="Search users"
              className={styles.searchInput}
            />

            <h3>Recent</h3>
          </div>
        </Drawer>
      )}

      {activePanel === "notifications" && (
        <Drawer
          title="Notifications"
          onClose={closePanel}
        >
          <div className={styles.panelContent}>
            <h3>New</h3>
          </div>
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