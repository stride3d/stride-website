/*!
 * Color mode toggler for Bootstrap's docs (https://getbootstrap.com/)
 * Copyright 2011-2022 The Bootstrap Authors
 * Licensed under the Creative Commons Attribution 3.0 Unported License.
 */

(() => {
  'use strict'

  // Read each time, not once at load: the user picks a theme and the system changes its own while the page is open
  const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)')
  const getStoredTheme = () => localStorage.getItem('theme')

  const resolveTheme = (theme) => {
      if (theme === 'auto') {
        return systemDarkQuery.matches ? 'dark' : 'light';
      } else {
        return theme;
      }
  }

  const getPreferredTheme = () => {
    const storedTheme = getStoredTheme()
    if (storedTheme) {
      return storedTheme
    }

    return systemDarkQuery.matches ? 'dark' : 'light'
  }

  const setTheme = function (theme) {
      const resolvedTheme = resolveTheme(theme);
      document.documentElement.setAttribute('data-bs-theme', resolvedTheme);
  }

  setTheme(getPreferredTheme())

  const showActiveTheme = theme => {
    const logo = document.querySelector('#logo');
    const themeDropdownButton = document.querySelector('#themeDropdown');
    const activeThemeIcon = document.querySelector(`[data-theme="${theme}"]`);
    themeDropdownButton.innerHTML = activeThemeIcon.outerHTML;

    const resolvedTheme = resolveTheme(theme);

    logo.src = `/images/svg/stride-logo-${resolvedTheme}.svg`;
  }

  systemDarkQuery.addEventListener('change', () => {
    const storedTheme = getStoredTheme()
    if (storedTheme !== 'light' && storedTheme !== 'dark') {
      setTheme(getPreferredTheme())
      showActiveTheme(getPreferredTheme())
    }
  })

  window.addEventListener('DOMContentLoaded', () => {
    showActiveTheme(getPreferredTheme())

    document.querySelectorAll('.dropdown-item-theme')
      .forEach(toggle => {
        toggle.addEventListener('click', () => {
          const theme = toggle.id.replace('Theme', '').toLowerCase();
          localStorage.setItem('theme', theme)
          setTheme(theme)
          showActiveTheme(theme)
        })
      })
  })
})()
