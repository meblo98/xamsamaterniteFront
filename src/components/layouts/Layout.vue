<template>
  <div class="layout">
    <!-- Sidebar -->
    <aside :class="['sidebar', { 'menu-open': isOpen }]">
      <nav class="menu">
        <!-- Burger Button (visible on mobile) -->

        <!-- Logo -->
        <div class="logo">
          <label class="toggle" for="checkbox" @click="toggleMenu">
            <div id="bar1" class="bars" style="background-color: #ddd"></div>
            <div id="bar2" class="bars" style="background-color: #ddd"></div>
            <div id="bar3" class="bars" style="background-color: #ddd"></div>
          </label>
          <img
            src="@/assets/images/logo.png"
            alt="XAM Sa Maternité"
            class="w-100"
          />
        </div>
        <ul v-if="role === 'admin'">
          <li class="nav-item">
            <router-link class="nav-link" to="/dashboard-admin"
              ><i class="fa-brands fa-windows"></i>Dashboard</router-link
            >
          </li>
          <li class="nav-item">
            <router-link class="nav-link" to="/structure"
              >Structure</router-link
            >
          </li>
          <li class="nav-item">
            <router-link class="nav-link" to="/listeVisite-admin"
              >Visite</router-link
            >
          </li>
          <li class="nav-item">
            <router-link class="nav-link" to="/listeSageFemme-admin"
              >Sage-femme</router-link
            >
          </li>
        </ul>
        <!-- Navigation Links -->
        <ul v-if="role === 'patiente'">
          <li>
            <router-link to="/dashboard-patiente"
              ><i class="fa-brands fa-windows"></i> Dashboard</router-link
            >
          </li>
          <li>
            <router-link to="/rv-patiente"
              ><i class="fas fa-calendar"></i> Rendez-vous</router-link
            >
          </li>
          <li>
            <router-link to="/conseil-patiente"
              ><i class="fas fa-lightbulb"></i> Conseils</router-link
            >
          </li>
          <li>
            <router-link to="/campagne-patiente">🔈 Campagnes</router-link>
          </li>
          <li>
            <router-link to="/assistant-patiente"
              ><i class="fas fa-comments"></i> Assistant IA</router-link
            >
          </li>
        </ul>

        <ul v-if="role === 'sage-femme'">
          <li>
            <router-link to="/dashboard-sage-femme" class="menu-link"
              ><i class="fa-brands fa-windows"></i> Dashboard</router-link
            >
          </li>
          <li>
            <router-link to="/patiente-sage-femme">🤰 Patientes</router-link>
          </li>
          <li>
            <router-link to="/badiene-sage-femme">👩‍🦰 Badienes Gox</router-link>
          </li>
          <li>
            <router-link to="/enfant-sage-femme">🧒 Enfant</router-link>
          </li>
        </ul>

        <ul v-if="role === 'badiene-gox'">
          <li>
            <router-link to="/dashboard-badiene-gox"
              ><i class="fa-brands fa-windows"></i> Dashboard</router-link
            >
          </li>
          <li>
            <router-link to="patiente-badiene-gox">🤰 Patiente</router-link>
          </li>
          <li>
            <router-link to="campagne-badiene-gox">🔈 Campagnes</router-link>
          </li>
        </ul>
      </nav>
    </aside>
    <!-- Overlay -->
    <div class="overlay" @click="toggleMenu"></div>

    <!-- Main Content -->
    <div class="main-content">
      <!-- Header -->
      <header class="header">
        <label class="toggle" for="checkbox" @click="toggleMenu">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="3em"
            height="3em"
            viewBox="0 0 512 512"
          >
            <path
              fill="#ddd"
              d="M32 96v64h448V96zm0 128v64h448v-64zm0 128v64h448v-64z"
            />
          </svg>
        </label>

        <div class="header-context">
          <span>{{ roleLabel }}</span>
          <strong>{{ pageTitle }}</strong>
        </div>

        <div class="user-profile">
          <div class="notification-menu">
            <button
              type="button"
              class="header-action"
              aria-label="Notifications"
              aria-haspopup="menu"
              :aria-expanded="notificationMenuOpen"
              @click="toggleNotificationMenu"
            >
              <font-awesome-icon :icon="faBell" />
            </button>
            <div
              v-if="notificationMenuOpen"
              class="notification-dropdown"
              role="menu"
            >
              <header>
                <strong>Notifications</strong>
                <small>Aucune nouvelle notification</small>
              </header>
              <div class="notification-empty">
                <font-awesome-icon :icon="faBellSlash" />
                <span>Vous êtes à jour.</span>
                <small>Les nouvelles notifications apparaîtront ici.</small>
              </div>
            </div>
          </div>

          <button
            type="button"
            class="header-action"
            aria-label="Paramètres"
            title="Paramètres"
            @click="openSettings"
          >
            <font-awesome-icon :icon="faGear" />
          </button>

          <div class="profile-menu">
            <button
              type="button"
              class="profile-trigger"
              aria-haspopup="menu"
              :aria-expanded="profileMenuOpen"
              @click="toggleProfileMenu"
            >
              <img
                :src="imageUrl || defaultAvatar"
                alt="Photo de profil"
                @error="imageUrl = defaultAvatar"
              />
              <span>
                <strong>{{ displayName }}</strong>
                <small>{{ roleLabel }}</small>
              </span>
              <font-awesome-icon :icon="faChevronDown" />
            </button>

            <div v-if="profileMenuOpen" class="profile-dropdown" role="menu">
              <button type="button" role="menuitem" @click="openSettings">
                <font-awesome-icon :icon="faGear" />
                <span><strong>Paramètres</strong><small>Modifier mon profil</small></span>
              </button>
              <button type="button" role="menuitem" @click="logout">
                <font-awesome-icon :icon="faRightFromBracket" />
                <span><strong>Déconnexion</strong><small>Fermer la session</small></span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <!-- Main Slot (Dynamic Content) -->
      <main class="main">
        <slot></slot>
      </main>
    </div>

    <nav
      class="mobile-nav"
      aria-label="Navigation mobile"
      :style="{ '--mobile-nav-count': mobileItems.length }"
    >
      <router-link
        v-for="item in mobileItems"
        :key="item.to"
        :to="item.to"
        :class="{ 'mobile-nav-main': item.main }"
      >
        <font-awesome-icon :icon="item.icon" />
        <span>{{ item.label }}</span>
      </router-link>
    </nav>
  </div>
</template>

<script>
import authService from "@/services/authService";
import { loadProfilePhoto, releaseProfilePhoto } from "@/services/profilePhotoService";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import {
  faBullhorn,
  faBell,
  faBellSlash,
  faCalendar,
  faChild,
  faClipboardList,
  faComments,
  faGear,
  faChevronDown,
  faHome,
  faHospital,
  faLightbulb,
  faPersonPregnant,
  faRightFromBracket,
  faUser,
  faUserNurse,
} from "@fortawesome/free-solid-svg-icons";

export default {
  name: "Layout",
  components: {
    FontAwesomeIcon,
  },
  data() {
    return {
      isOpen: false, // Sidebar starts closed on mobile
      userRole: "", // Store the user's role
      profileImage: "", // Store the profile image URL
      userData: {}, // Store the user data
      profileMenuOpen: false,
      notificationMenuOpen: false,
      imageUrl: "",
      profilePhotoObjectUrl: null,
      faChevronDown,
      faBell,
      faBellSlash,
      faGear,
      faRightFromBracket,
      defaultAvatar:
        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='50' fill='%23ede8ff'/%3E%3Ccircle cx='50' cy='40' r='18' fill='%236932f9'/%3E%3Cpath d='M20 90c3-21 15-31 30-31s27 10 30 31' fill='%236932f9'/%3E%3C/svg%3E",
    };
  },
  computed: {
    role() {
      return localStorage.getItem("role");
    },
    roleLabel() {
      return {
        admin: "Administrateur",
        patiente: "Patiente",
        "sage-femme": "Sage-femme",
        "badiene-gox": "Badiène Gox",
      }[this.role] || "Utilisateur";
    },
    displayName() {
      return (
        [this.userData?.prenom, this.userData?.nom].filter(Boolean).join(" ") ||
        this.roleLabel
      );
    },
    pageTitle() {
      return this.$route.meta.title || "SamaSanté";
    },
    mobileItems() {
      const menus = {
        admin: [
          { to: "/dashboard-admin", icon: faHome, label: "Accueil" },
          { to: "/structure", icon: faHospital, label: "Structures" },
          { to: "/listeVisite-admin", icon: faClipboardList, label: "Visites" },
          { to: "/listeSageFemme-admin", icon: faUserNurse, label: "Sages-femmes" },
          { to: "/settings", icon: faUser, label: "Profil" },
        ],
        patiente: [
          { to: "/dashboard-patiente", icon: faHome, label: "Accueil" },
          { to: "/rv-patiente", icon: faCalendar, label: "Rendez-vous" },
          { to: "/conseil-patiente", icon: faLightbulb, label: "Conseils" },
          { to: "/assistant-patiente", icon: faComments, label: "IA", main: true },
          { to: "/settings", icon: faUser, label: "Profil" },
        ],
        "sage-femme": [
          { to: "/dashboard-sage-femme", icon: faHome, label: "Accueil" },
          { to: "/patiente-sage-femme", icon: faPersonPregnant, label: "Patientes" },
          { to: "/badiene-sage-femme", icon: faUserNurse, label: "Badiènes" },
          { to: "/enfant-sage-femme", icon: faChild, label: "Enfants" },
          { to: "/settings", icon: faUser, label: "Profil" },
        ],
        "badiene-gox": [
          { to: "/dashboard-badiene-gox", icon: faHome, label: "Accueil" },
          { to: "/patiente-badiene-gox", icon: faPersonPregnant, label: "Patientes" },
          { to: "/campagne-badiene-gox", icon: faBullhorn, label: "Campagnes" },
          { to: "/settings", icon: faUser, label: "Profil" },
        ],
      };

      return menus[this.role] || [];
    },
  },
  mounted() {
    this.fetchProfile();
    document.addEventListener("click", this.closeHeaderMenus);
  },
  beforeUnmount() {
    document.removeEventListener("click", this.closeHeaderMenus);
    releaseProfilePhoto(this.profilePhotoObjectUrl);
  },
  methods: {
    logout() {
      // Supprimer le token de l'utilisateur
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("user");
      // Faire la redirection vers la racine
      this.$router.push({ name: "login" });
    },
    toggleProfileMenu(event) {
      event.stopPropagation();
      this.profileMenuOpen = !this.profileMenuOpen;
      this.notificationMenuOpen = false;
    },
    toggleNotificationMenu(event) {
      event.stopPropagation();
      this.notificationMenuOpen = !this.notificationMenuOpen;
      this.profileMenuOpen = false;
    },
    closeHeaderMenus(event) {
      if (!event.target.closest(".profile-menu")) {
        this.profileMenuOpen = false;
      }
      if (!event.target.closest(".notification-menu")) {
        this.notificationMenuOpen = false;
      }
    },
    toggleMenu() {
      this.isOpen = !this.isOpen;
    },
    openSettings() {
      this.$router.push("/settings");
    },
    async fetchProfile() {
      try {
        // Appel API pour récupérer les données de l'utilisateur
        const response = await authService.getUser();
        const userData = response.user;

        if (userData) {
          this.userData = userData;
          releaseProfilePhoto(this.profilePhotoObjectUrl);
          this.profilePhotoObjectUrl = null;
          this.imageUrl = this.defaultAvatar;
          if (userData.photo) {
            try {
              this.profilePhotoObjectUrl = await loadProfilePhoto(userData.id);
              this.imageUrl = this.profilePhotoObjectUrl;
            } catch {
              this.imageUrl = this.defaultAvatar;
            }
          }
        }
      } catch (error) {
        // console.error(
        //   "Erreur lors de la récupération des données utilisateur",
        //   error
        // );
      }
    },
  },
};
</script>

<style scoped>
@import url("https://cdn-uicons.flaticon.com/2.6.0/uicons-bold-rounded/css/uicons-bold-rounded.css");
@import url("https://cdn-uicons.flaticon.com/2.6.0/uicons-regular-rounded/css/uicons-regular-rounded.css");
@import url("https://cdn-uicons.flaticon.com/2.6.0/uicons-bold-rounded/css/uicons-bold-rounded.css");

.layout {
  display: flex;
  min-height: 100vh;
}

.dropdown {
  position: relative;
  display: inline-block;
}

.main {
  margin-top: 100px;
}

.dropdown-toggle {
  background-color: #fff;
  border: none;
  padding: 10px;
  cursor: pointer;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background-color: #fff;
  border: 1px solid #ddd;
  padding: 10px;
  display: none;
}

.dropdown-menu li {
  margin-bottom: 10px;
}

.dropdown-menu li a {
  color: #333;
  text-decoration: none;
}

.active {
  background-color: #f0f0f0;
  border-radius: 5px;
  padding: 10px;
}

.dropdown:hover .dropdown-menu {
  display: block;
}

/* Sidebar (desktop default) */
.sidebar {
  width: 250px;
  height: 100vh;
  background-color: #ffffff;
  transition: left 0.3s ease;
  position: relative;
  box-shadow: 4px 0 24px rgba(31, 41, 55, 0.08);
}
.badge-number {
  position: absolute;
  inset: -2px -5px auto auto;
  font-weight: normal;
  font-size: 12px;
  padding: 3px 6px;
}
.notifications {
  inset: 8px -15px auto auto !important;
}
.notifications .notification-item {
  display: flex;
  align-items: center;
  padding: 15px 10px;
  transition: 0.3s;
}
.notifications .notification-item i {
  margin: 0 20px 0 10px;
  font-size: 24px;
}
.notifications .notification-item h4 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 5px;
}
.notifications .notification-item p {
  font-size: 13px;
  margin-bottom: 3px;
  color: #919191;
}
.notifications .notification-item:hover {
  background-color: #f6f9ff;
}

.header {
  /* display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background-color: #ffffff; */
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 90px;
  padding: 0 20px;
  margin-left: 250px;
  background-color: #ffffff;
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  z-index: 10;
}

.main-content {
  flex-grow: 1;
  padding: 20px;
}

#checkbox {
  display: none;
}

.toggle {
  display: none;
}

.bars {
  width: 100%;
  height: 4px;
  background-color: rgb(253, 255, 243);
  border-radius: 5px;
  transition-duration: 0.3s;
}

#checkbox:checked + .toggle #bar2 {
  transform: translateY(14px) rotate(60deg);
  margin-left: 0;
  transform-origin: right;
  transition-duration: 0.3s;
  z-index: 2;
}

#checkbox:checked + .toggle #bar1 {
  transform: translateY(28px) rotate(-60deg);
  transition-duration: 0.3s;
  transform-origin: left;
  z-index: 1;
}

#checkbox:checked + .toggle {
  transform: rotate(-90deg);
}

/* Sidebar Menu for Larger Screens */
.menu ul {
  list-style: none;
  padding: 0;
}

.menu ul li {
  margin: 15px 0;
}

.menu ul li a {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 12px;
  padding: 12px 14px;
  color: #4b5563;
  border-radius: 10px;
  text-decoration: none;
  transition: 0.2s ease;
}

.menu ul li a:hover,
.menu ul li a.router-link-active {
  color: #5b32f3;
  background: #f1edff;
}

.main-content {
  background: #f7f8fc;
}

.mobile-nav {
  display: none;
}

.header {
  box-shadow: 0 2px 18px rgba(31, 41, 55, 0.06);
}

.header-context {
  display: grid;
  min-width: 0;
}
.header-context span {
  color: #8a91a3;
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}
.header-context strong {
  overflow: hidden;
  color: #24176b;
  font-size: 1.05rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.user-profile {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}
.header-action {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border: 1px solid #ebe8f3;
  border-radius: 12px;
  color: #6932f9;
  background: #ffffff;
  cursor: pointer;
}
.header-action:hover {
  background: #f1edff;
}
.profile-menu {
  position: relative;
}
.notification-menu {
  position: relative;
}
.notification-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 40;
  width: 300px;
  overflow: hidden;
  border: 1px solid #ebe8f3;
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 16px 40px rgba(31, 41, 55, 0.16);
}
.notification-dropdown header {
  display: grid;
  padding: 1rem;
  border-bottom: 1px solid #eceaf2;
}
.notification-dropdown header strong {
  color: #24176b;
}
.notification-dropdown header small {
  color: #8990a1;
}
.notification-empty {
  display: grid;
  justify-items: center;
  gap: 0.35rem;
  padding: 1.75rem 1rem;
  color: #8990a1;
  text-align: center;
}
.notification-empty svg {
  margin-bottom: 0.35rem;
  color: #b7b0c9;
  font-size: 1.8rem;
}
.notification-empty span {
  color: #4b5563;
  font-weight: 600;
}
.profile-trigger {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 210px;
  padding: 0.45rem 0.65rem;
  border: 1px solid #ebe8f3;
  border-radius: 14px;
  color: #4b5563;
  background: #ffffff;
  cursor: pointer;
}
.profile-trigger:hover {
  border-color: #d8d0f5;
  background: #fcfbff;
}
.profile-trigger img {
  width: 42px;
  height: 42px;
  object-fit: cover;
  border-radius: 12px;
}
.profile-trigger > span {
  display: grid;
  flex: 1;
  min-width: 0;
  text-align: left;
}
.profile-trigger strong,
.profile-trigger small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.profile-trigger strong {
  color: #24176b;
  font-size: 0.88rem;
}
.profile-trigger small {
  color: #8990a1;
  font-size: 0.72rem;
}
.profile-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 40;
  width: 240px;
  overflow: hidden;
  padding: 0.45rem;
  border: 1px solid #ebe8f3;
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 16px 40px rgba(31, 41, 55, 0.16);
}
.profile-dropdown button {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.75rem;
  border: 0;
  border-radius: 10px;
  color: #4b5563;
  background: transparent;
  text-align: left;
  cursor: pointer;
}
.profile-dropdown button:hover {
  color: #6932f9;
  background: #f1edff;
}
.profile-dropdown button > span {
  display: grid;
}
.profile-dropdown small {
  color: #8990a1;
}

/* Responsive Styles for Mobile (max-width: 768px) */
@media (max-width: 768px) {
  .sidebar,
  .overlay,
  .header .toggle {
    display: none;
  }

  .header {
    margin-left: 0;
  }

  .header-context {
    display: none;
  }

  .header-action {
    display: none;
  }

  .notification-menu .header-action {
    display: grid;
  }

  .user-profile {
    gap: 0.45rem;
  }

  .profile-trigger {
    min-width: 0;
    padding: 0.35rem;
    border: 0;
  }

  .profile-trigger > span {
    display: none;
  }

  .profile-trigger > svg {
    display: block;
    width: 0.72rem;
    height: 0.72rem;
  }

  .profile-trigger img {
    width: 38px;
    height: 38px;
  }

  .profile-dropdown {
    position: fixed;
    top: 66px;
    right: 12px;
    width: min(240px, calc(100vw - 24px));
  }

  .notification-dropdown {
    position: fixed;
    top: 66px;
    right: 12px;
    width: min(300px, calc(100vw - 24px));
  }

  .main-content {
    margin-left: 0;
    padding: 12px 12px 96px;
  }

  .main {
    margin-top: 82px;
  }

  .mobile-nav {
    position: fixed;
    right: 12px;
    bottom: max(12px, env(safe-area-inset-bottom));
    left: 12px;
    z-index: 30;
    display: grid;
    grid-template-columns: repeat(var(--mobile-nav-count, 5), 1fr);
    align-items: end;
    padding: 8px 6px max(8px, env(safe-area-inset-bottom));
    border: 1px solid rgba(105, 50, 249, 0.12);
    border-radius: 22px;
    background: rgba(255, 255, 255, 0.96);
    box-shadow: 0 12px 35px rgba(31, 41, 55, 0.18);
    backdrop-filter: blur(16px);
  }

  .mobile-nav a {
    display: grid;
    justify-items: center;
    gap: 3px;
    min-width: 0;
    padding: 7px 2px;
    color: #737b8c;
    font-size: 0.68rem;
    text-decoration: none;
  }

  .mobile-nav svg {
    font-size: 1.15rem;
  }

  .mobile-nav span {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .mobile-nav a.router-link-active {
    color: #6932f9;
  }

  .mobile-nav a.mobile-nav-main {
    position: relative;
    top: -12px;
    width: 58px;
    height: 58px;
    justify-self: center;
    place-content: center;
    border: 5px solid #f7f8fc;
    border-radius: 50%;
    color: white;
    background: #6932f9;
    box-shadow: 0 8px 20px rgba(105, 50, 249, 0.32);
  }

  .mobile-nav a.mobile-nav-main span {
    display: none;
  }

  .mobile-nav a.mobile-nav-main svg {
    font-size: 1.35rem;
  }

  .mobile-nav a.mobile-nav-main.router-link-active {
    color: white;
    background: #5425df;
  }

  /* Layout for Small Screens */
  .layout {
    flex-direction: column;
  }

  .sidebar {
    position: fixed;
    left: -250px;
    /* Hidden by default */
    height: 100vh;
    transition: left 0.3s ease;
    z-index: 20;
    /* Ensure the sidebar is above other content */
  }

  .sidebar.menu-open {
    left: 0;
    /* Show the sidebar when menu is open */
  }

  .toggle {
    position: relative;
    width: 40px;
    height: 40px;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    transition-duration: 0.3s;
  }

  .search-bar {
    position: relative;
    width: 200px;
    margin-left: 50px;
  }

  /* Sidebar Initially Hidden on Mobile */
  .sidebar {
    position: absolute;
    left: -250px;
    /* Hidden by default */
    height: 100vh;
    transition: left 0.3s ease;
  }

  /* When Menu is Open */
  .sidebar.menu-open {
    left: 0;
    /* Slide Sidebar in */
  }

  /* Show Burger Button on Mobile */
  .burger {
    display: block;
    top: 15px;
    right: 15px;
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
  }

  /* Hide Menu by Default on Mobile */
  .menu ul {
    display: none;
  }

  /* Display Menu when open */
  .sidebar.menu-open ul {
    display: block;
  }

  /* Adjust Search Bar and Profile for Mobile */
  .search-bar input {
    width: 100px;
  }

  .user-profile img {
    width: 30px;
    height: 30px;
  }

  .header {
    flex-direction: row;
    height: auto;
    padding: 10px;
    margin-left: 0;
    /* Supprime le décalage à gauche */
  }
}

@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: -250px;
    height: 100vh;
    width: 250px;
    background-color: #fff;
    transition: left 0.3s ease;
    z-index: 20;
  }

  .sidebar.menu-open {
    left: 0;
  }

  .overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 19;
    display: none;
  }

  .sidebar.menu-open + .overlay {
    display: block;
  }
}

.sidebar.fixed {
  position: fixed;
  /* Rendre la barre latérale fixe */
  left: 0;
  top: 0;
  height: 100vh;
  /* S'assurer qu'elle occupe toute la hauteur */
  z-index: 10;
  /* S'assurer qu'elle reste au-dessus des autres éléments */
}

/* Smaller Mobile Screens (max-width: 480px) */
@media (max-width: 480px) {
  .sidebar {
    width: 100%;
    left: -100%;
  }

  .toggle {
    position: relative;
    width: 40px;
    height: 40px;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    transition-duration: 0.3s;
  }

  .sidebar.menu-open {
    left: 0;
  }
}

@media (min-width: 769px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    bottom: 0;
  }

  .main-content {
    margin-left: 250px;
    /* Adjust this value to match the sidebar width */
  }
}

.bars {
  width: 30px;
  /* Ajustez la largeur selon vos besoins */
  height: 4px;
  /* Épaisseur des barres */
  background-color: #ddd;
  /* Couleur par défaut */
  border-radius: 5px;
  /* Coins arrondis */
  transition: all 0.3s ease;
  /* Animation lors du changement d'état */
  position: relative;
  /* Pour positionner les barres */
}

#bar1 {
  transform-origin: left;
  /* Origine de transformation pour la rotation */
}

#bar2 {
  opacity: 1;
  /* Visible par défaut */
  transition: opacity 0.3s ease;
  /* Animation de l'opacité */
}

#bar3 {
  transform-origin: left;
  /* Origine de transformation pour la rotation */
}

/* Styles lorsque le menu est ouvert */
.menu-open #bar1 {
  transform: rotate(45deg) translateY(10px);
  /* Rotation et décalage vers le bas */
}

.menu-open #bar2 {
  opacity: 0;
  /* Invisible lorsque le menu est ouvert */
}

.menu-open #bar3 {
  transform: rotate(-45deg) translateY(-10px);
  /* Rotation et décalage vers le haut */
}
</style>
