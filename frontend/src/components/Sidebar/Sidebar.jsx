import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Avatar from "../Avatar/Avatar";

import logo from "../../assets/icons/logo.svg";

import homeIcon from "../../assets/icons/home.svg";
import homeActiveIcon from "../../assets/icons/home-active.svg";

import searchIcon from "../../assets/icons/search.svg";
import searchActiveIcon from "../../assets/icons/search-active.svg";

import exploreIcon from "../../assets/icons/explore.svg";
import exploreActiveIcon from "../../assets/icons/explore-active.svg";

import messagesIcon from "../../assets/icons/messages.svg";
import messagesActiveIcon from "../../assets/icons/messages-active.svg";

import notificationsIcon from "../../assets/icons/notifications.svg";
import notificationsActiveIcon from "../../assets/icons/notifications-active.svg";

import createIcon from "../../assets/icons/create.svg";

import styles from "./Sidebar.module.scss";

const navigationItems = [
  {
    label: "Home",
    path: "/home",
    icon: homeIcon,
    activeIcon: homeActiveIcon,
  },
  {
    label: "Search",
    panel: "search",
    icon: searchIcon,
    activeIcon: searchActiveIcon,
  },
  {
    label: "Explore",
    path: "/explore",
    icon: exploreIcon,
    activeIcon: exploreActiveIcon,
  },
  {
    label: "Messages",
    path: "/messages",
    icon: messagesIcon,
    activeIcon: messagesActiveIcon,
  },
  {
    label: "Notifications",
    panel: "notifications",
    icon: notificationsIcon,
    activeIcon: notificationsActiveIcon,
  },
  {
    label: "Create",
    panel: "create",
    icon: createIcon,
    activeIcon: createIcon,
  },
];

function Sidebar({ activePanel, onPanelChange }) {
  const { user } = useAuth();

  return (
    <aside className={styles.sidebar}>
      <Link
        to="/home"
        className={styles.logoLink}
        onClick={() => onPanelChange(null)}
      >
        <img src={logo} alt="ICHgram" className={styles.logo} />
      </Link>

      <nav className={styles.navigation} aria-label="Main navigation">
        {navigationItems.map((item) => {
          if (item.path) {
            return (
              <NavLink
                key={item.label}
                to={item.path}
                onClick={() => onPanelChange(null)}
                className={({ isActive }) =>
                  `${styles.navItem} ${
                    isActive && !activePanel ? styles.active : ""
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <img
                      src={
                        isActive && !activePanel ? item.activeIcon : item.icon
                      }
                      alt=""
                      className={styles.icon}
                    />

                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          }

          const isActive = activePanel === item.panel;

          return (
            <button
              key={item.label}
              type="button"
              className={`${styles.navItem} ${isActive ? styles.active : ""}`}
              aria-expanded={isActive}
              onClick={() => onPanelChange(isActive ? null : item.panel)}
            >
              <img
                src={isActive ? item.activeIcon : item.icon}
                alt=""
                className={styles.icon}
              />

              <span>{item.label}</span>
            </button>
          );
        })}

        <NavLink
          to="/profile"
          onClick={() => onPanelChange(null)}
          className={({ isActive }) =>
            `${styles.navItem} ${styles.profile} ${
              isActive && !activePanel ? styles.active : ""
            }`
          }
        >
          <Avatar src={user?.avatar} alt="" size={24} />

          <span>Profile</span>
        </NavLink>
      </nav>
    </aside>
  );
}

export default Sidebar;
