'use strict';

(() => {
  const config = window.SITE;
  const base = document.body.dataset.base || './';

  const createElement = (tag, text) => {
    const element = document.createElement(tag);

    if (text) {
      element.textContent = text;
    }

    return element;
  };

  const createLink = (name, url) => {
    const anchor = createElement('a', name);

    if (url) {
      anchor.href = url;
    } else {
      anchor.setAttribute('aria-disabled', 'true');
      anchor.title = '未設定';
    }

    return anchor;
  };

  const safeExternalUrl = (url) => {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' ? parsed.href : null;
    } catch {
      return null;
    }
  };

  const createIcon = (paths) => {
    const namespace = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(namespace, 'svg');

    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');

    for (const pathData of paths) {
      const path = document.createElementNS(namespace, 'path');
      path.setAttribute('d', pathData);
      svg.append(path);
    }

    return svg;
  };

  const globalNav = document.querySelector('.global-nav');

  if (globalNav) {
    const brand = createLink(config.name, `${base}index.html`);
    brand.prepend(
      createIcon([
        'M2.7 10.3a2.4 2.4 0 0 0 0 3.4l7.6 7.6a2.4 2.4 0 0 0 3.4 0l7.6-7.6a2.4 2.4 0 0 0 0-3.4l-7.6-7.6a2.4 2.4 0 0 0-3.4 0Z'
      ])
    );
    brand.className = 'brand';
    globalNav.append(brand);
    for (const project of config.projects) {
      // 旧SVGロゴ版を残します。
      // const projectLink = createLink('', `${base}${project.path}`);
      // projectLink.className = 'project-link';
      // projectLink.setAttribute('aria-label', project.name);
      // if (project.logo) {
      //   const logo = createElement('img');
      //   logo.className = 'project-logo';
      //   logo.src = `${base}${project.logo}`;
      //   logo.alt = project.name;
      //   projectLink.append(logo);
      // } else {
      //   projectLink.textContent = project.name;
      // }
      // globalNav.append(projectLink);

      const projectLink = createLink(project.name, `${base}${project.path}`);
      projectLink.className = 'project-link';
      globalNav.append(projectLink);
    }

    const blog = createLink('Blog', safeExternalUrl(config.blog));
    blog.className = 'push';

    globalNav.append(
      blog,
      createLink('GitHub', safeExternalUrl(config.github))
    );

    const themeButton = createElement('button', 'テーマ切替');
    themeButton.type = 'button';
    themeButton.prepend(
      createIcon([
        'M12 3a6.364 6.364 0 0 0 9 9 9 9 0 1 1-9-9Z'
      ])
    );
    globalNav.append(themeButton);

    try {
      const storedTheme = localStorage.getItem('theme');

      if (['dark', 'light'].includes(storedTheme)) {
        document.documentElement.dataset.theme = storedTheme;
      }
    } catch {
      // localStorage が利用できない環境では OS 設定を使用します。
    }

    themeButton.addEventListener('click', () => {
      const root = document.documentElement;
      const isDark = root.dataset.theme
        ? root.dataset.theme === 'dark'
        : !matchMedia('(prefers-color-scheme: light)').matches;

      root.dataset.theme = isDark ? 'light' : 'dark';

      try {
        localStorage.setItem('theme', root.dataset.theme);
      } catch {
        // 保存できない場合もテーマ切替自体は維持します。
      }
    });
  }

  for (const downloadBox of document.querySelectorAll('[data-downloads]')) {
    for (const [os, url] of Object.entries(config.downloads)) {
      const externalUrl = safeExternalUrl(url);
      const item = externalUrl
        ? createLink(os, externalUrl)
        : createElement('button', `${os} · 未設定`);

      item.className = 'btn';

        if (externalUrl) {
            item.target = '_blank';
            item.rel = 'noopener noreferrer';
        } else {
            item.disabled = true;
        }

      downloadBox.append(item);
    }
  }

  const contact = document.querySelector('[data-contact]');
  const contactUrl = safeExternalUrl(config.contact);

  if (contact && contactUrl) {
    contact.replaceChildren(
      createLink('問い合わせ先を開く', contactUrl)
    );
  }

  for (const gallery of document.querySelectorAll('[data-gallery]')) {
    const buttons = [...gallery.querySelectorAll('[data-src]')];
    const stage = gallery.querySelector('[data-stage]');
    const description = gallery.querySelector('[data-description]');
    let current = -1;

    const select = (index) => {
      if (index === current || !buttons[index] || !stage) {
        return;
      }

      current = index;
      const button = buttons[index];
      const previousMedia = stage.firstElementChild;

      if (previousMedia?.tagName === 'VIDEO') {
        previousMedia.pause();
        previousMedia.removeAttribute('src');
        previousMedia.load();
      }

      const media = createElement(
        button.dataset.kind === 'video' ? 'video' : 'img'
      );

      media.className = 'media';

      if (media.tagName === 'VIDEO') {
        media.controls = true;
        media.playsInline = true;
        media.preload = 'none';

        if (button.dataset.poster) {
          media.poster = button.dataset.poster;
        }

        media.setAttribute('aria-label', button.textContent.trim());
      } else {
        media.alt = button.textContent.trim();
      }

      media.src = button.dataset.src;
      stage.replaceChildren(media);

      if (description) {
        description.textContent = button.dataset.description || '';
      }

      buttons.forEach((item, buttonIndex) => {
        item.setAttribute(
          'aria-pressed',
          String(index === buttonIndex)
        );
      });
    };

    buttons.forEach((button, index) => {
      button.addEventListener('click', () => select(index));
    });

    gallery.querySelector('[data-prev]')?.addEventListener('click', () => {
      select((current + buttons.length - 1) % buttons.length);
    });

    gallery.querySelector('[data-next]')?.addEventListener('click', () => {
      select((current + 1) % buttons.length);
    });

    if (buttons.length) {
      select(0);
    }
  }
})();
