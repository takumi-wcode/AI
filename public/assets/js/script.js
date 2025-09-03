document.addEventListener("DOMContentLoaded", () => {
  // --- 定義 ---
  const drawerIcon = document.querySelector(".js-drawer-icon");
  const drawer = document.querySelector("#js-drawer");
  // ドロワー内のページ内リンク
  const drawerNavItems = document.querySelectorAll('.p-drawer__inner a[href^="#"]');
  const header = document.querySelector("header");
  // ヘッダーの高さを取得 (ヘッダー要素が存在しない場合も考慮)
  const headerHeight = header ? header.offsetHeight : 0;
  const breakpoint = 1149;
  // すべてのページ内リンク
  const links = document.querySelectorAll('a[href^="#"]');

  // --- ハンバーガーメニュー (ドロワー) 機能 ---

  // メニューを開く処理
  const openMenu = () => {
    if (drawer && drawerIcon) {
      // 要素が存在するか確認
      drawer.classList.add("js-show");
      drawerIcon.classList.add("js-show");
      // オプション: ドロワー表示中に背景スクロールを無効にする場合
      // document.body.classList.add('is-drawer-open');
    }
  };

  // メニューを閉じる処理
  const closeMenu = () => {
    if (drawer && drawerIcon) {
      // 要素が存在するか確認
      drawer.classList.remove("js-show");
      drawerIcon.classList.remove("js-show");
      // オプション: 背景スクロール無効化を解除する場合
      // document.body.classList.remove('is-drawer-open');
    }
  };

  // メニューの開閉を切り替える処理
  const toggleMenu = () => {
    if (drawer && drawer.classList.contains("js-show")) {
      closeMenu();
    } else {
      openMenu();
    }
  };

  // ウィンドウのリサイズ時の処理
  const handleResize = () => {
    const windowWidth = window.innerWidth;
    // ウィンドウ幅がブレークポイントより大きく、かつドロワーが開いている場合は閉じる
    if (windowWidth > breakpoint && drawer && drawer.classList.contains("js-show")) {
      closeMenu();
    }
  };

  // メニュー外をクリックしたときの処理
  const handleClickOutside = (event) => {
    // ドロワーが開いていて、かつクリックされた要素がドロワーの内部でもドロワーアイコンでもない場合
    if (drawer && drawerIcon && drawer.classList.contains("js-show") && !drawer.contains(event.target) && !drawerIcon.contains(event.target)) {
      closeMenu();
    }
  };

  // --- スムーススクロール機能 ---

  // 指定位置へスムーススクロールする関数
  const smoothScrollTo = (targetPosition, duration = 600) => {
    const start = window.scrollY; // 現在のスクロール位置
    let startTime = null;

    // イージング関数 (ここでは easeOutCubic に近いものを採用)
    const ease = (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t);

    // スクロールアニメーションをフレームごとに実行
    const animateScroll = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1); // 進行度 (0から1)
      const easeProgress = ease(progress); // イージング適用後の進行度
      const scrollAmount = start + (targetPosition - start) * easeProgress; // スクロール量

      window.scrollTo(0, scrollAmount); // 実際にスクロールを実行

      // アニメーションが完了していなければ次のフレームを要求
      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      }
    };

    requestAnimationFrame(animateScroll); // アニメーション開始
  };

  // すべてのページ内リンクに対してクリックスムーススクロール処理を追加
  links.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault(); // デフォルトのリンク動作をキャンセル

      const href = e.currentTarget.getAttribute("href"); // リンクの href 属性を取得
      // ターゲット要素を取得 (#だけのhrefの場合はhtml要素をターゲットにする)
      const target = href === "#" ? document.documentElement : document.querySelector(href);

      if (target) {
        // ターゲット要素の絶対位置を取得し、ヘッダーの高さを考慮して調整
        const targetRect = target.getBoundingClientRect().top;
        const targetPosition = targetRect + window.scrollY - headerHeight;

        smoothScrollTo(targetPosition); // スムーススクロール実行
      }
    });
  });

  // --- スクロールイベント処理 (ページトップボタン表示/非表示用) ---

  // --- イベントリスナー設定 ---

  // ハンバーガーアイコンがクリックされたとき
  if (drawerIcon) {
    // 要素が存在するか確認
    drawerIcon.addEventListener("click", toggleMenu);
  }

  // ウィンドウがリサイズされたとき
  window.addEventListener("resize", handleResize);

  // ドキュメント全体がクリックされたとき (メニュー外クリック用)
  document.addEventListener("click", handleClickOutside);

  // ドロワー内のナビゲーションリンクがクリックされたとき
  drawerNavItems.forEach((item) => {
    item.addEventListener("click", (event) => {
      event.preventDefault(); // デフォルトのリンク動作をキャンセル
      closeMenu(); // ドロワーを閉じる

      // ドロワーを閉じた後、そのリンクに対応する位置へスムーススクロールを実行
      const href = event.currentTarget.getAttribute("href");
      const target = href === "#" ? document.documentElement : document.querySelector(href);

      if (target) {
        const targetRect = target.getBoundingClientRect().top;
        const targetPosition = targetRect + window.scrollY - headerHeight;

        // closeMenuのアニメーションによっては、少し遅延させるとより自然になる場合があります
        setTimeout(() => {
          smoothScrollTo(targetPosition);
        }, 50); // 必要に応じて遅延時間を調整
      }
    });
  });
});

// アコーディオン
document.addEventListener("DOMContentLoaded", () => {
  setUpAccordion();
});

const setUpAccordion = () => {
  const details = document.querySelectorAll(".js-details");
  const IS_OPENED_CLASS = "is-opened";

  details.forEach((element) => {
    const summary = element.querySelector(".js-summary");
    const content = element.querySelector(".js-content");

    // ★★★ 初期のpadding値をdata属性に保存 ★★★
    const computedStyle = window.getComputedStyle(content);
    content.dataset.paddingTop = computedStyle.paddingTop;
    content.dataset.paddingBottom = computedStyle.paddingBottom;

    // 初期状態が閉じている場合、CSSでpaddingやheightが0に設定されているか、
    // もしくはJavaScriptで初期化時に設定する必要があります。
    // 例: もしCSSで初期状態のpaddingが0でないなら、ここで設定します。
    if (!element.classList.contains(IS_OPENED_CLASS) && !element.hasAttribute("open")) {
      content.style.paddingTop = "0px";
      content.style.paddingBottom = "0px";
      content.style.height = "0px";
      content.style.opacity = "0";
    }

    element.addEventListener("click", (event) => {
      event.preventDefault();

      if (element.classList.contains(IS_OPENED_CLASS)) {
        element.classList.toggle(IS_OPENED_CLASS);
        closingAnim(content, element).restart();
      } else {
        element.classList.toggle(IS_OPENED_CLASS);
        element.setAttribute("open", "true");
        openingAnim(content).restart(); // contentを渡す
      }
    });
  });
};

/**
 * アコーディオンを閉じる時のアニメーション
 */
const closingAnim = (content, element) =>
  gsap.to(content, {
    height: 0,
    opacity: 0,
    paddingTop: 0,
    paddingBottom: 0,
    duration: 0.4,
    ease: "power3.out",
    overwrite: true,
    onComplete: () => {
      element.removeAttribute("open");
    },
  });

/**
 * アコーディオンを開く時のアニメーション
 */
const openingAnim = (content) => {
  const originalPaddingTop = content.dataset.paddingTop || "0px";
  const originalPaddingBottom = content.dataset.paddingBottom || "0px";

  // 1. アニメーションの最終状態のスタイルを一時的に適用して、その時の高さを取得
  gsap.set(content, {
    paddingTop: originalPaddingTop,
    paddingBottom: originalPaddingBottom,
    height: "auto", // 高さを計算させるために一時的にautoに
    opacity: 1, // opacityも最終状態にしておく（高さ計算に直接影響は少ないが念のため）
  });
  const autoHeight = gsap.getProperty(content, "height"); // padding適用後の具体的な高さを取得

  // 2. アニメーションの開始状態のスタイルに戻す (gsap.fromToの'from'相当)
  gsap.set(content, {
    height: 0,
    opacity: 0,
    paddingTop: 0,
    paddingBottom: 0,
  });

  // 3. 計算した具体的な高さに向かってアニメーション (gsap.toを使用)
  return gsap.to(content, {
    height: autoHeight, // ★計算した具体的な高さにアニメーション
    opacity: 1,
    paddingTop: originalPaddingTop,
    paddingBottom: originalPaddingBottom,
    duration: 0.4,
    ease: "power3.out",
    overwrite: true,
    onComplete: () => {
      // 4. アニメーション完了後にheightを"auto"に戻し、コンテンツの動的な変更に対応
      gsap.set(content, { height: "auto" });
    },
  });
};

// tab切り替え
$(".p-point__tab-item").on("click", function () {
  //tabの切り替え
  $(".p-point__tab-item").attr("aria-selected", "false");
  $(this).attr("aria-selected", "true");

  //tab panelの切り替え
  $(".p-point__tab-content").removeClass("js-show");
  $("#" + $(this).attr("aria-controls")).addClass("js-show");

  return false;
});

const intersectionObserver = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add("u-is-in-view");
    } else {
      // entry.target.classList.remove("is-in-view");
    }
  });
});

// セクションタイトルフェードイン
const inViewItems = document.querySelectorAll(".js-in-view");

inViewItems.forEach(function (inViewItem) {
  intersectionObserver.observe(inViewItem);
});

// // GSAP animation
window.addEventListener("load", function () {
  gsap.registerPlugin(ScrollTrigger);
  // slideIn
  const slideInLeftItems = document.querySelectorAll(".u-animation__slideIn-left");
  slideInLeftItems.forEach((item) => {
    ScrollTrigger.create({
      trigger: item,
      start: "top 80%", // 要素が上部から70%の位置で発火
      onEnter: () => {
        // 要素内に入ったら、js-showクラスをつける
        item.classList.add("js-show");
      },
    });
  });
  const slideInRightItems = document.querySelectorAll(".u-animation__slideIn-right");
  slideInRightItems.forEach((item) => {
    ScrollTrigger.create({
      trigger: item,
      start: "top 80%", // 要素が上部から70%の位置で発火
      onEnter: () => {
        // 要素内に入ったら、js-showクラスをつける
        item.classList.add("js-show");
      },
    });
  });
  // fadeIN
  const fadeInItems = document.querySelectorAll(".u-animation-fadeIn");
  fadeInItems.forEach((item) => {
    ScrollTrigger.create({
      trigger: item,
      start: "top 90%", // 要素が上部から70%の位置で発火
      onEnter: () => {
        // 要素内に入ったら、js-showクラスをつける
        item.classList.add("js-show");
      },
    });
  });
  const ScaleInItems = document.querySelectorAll(".u-animation-ScaleIn");
  ScaleInItems.forEach((item) => {
    ScrollTrigger.create({
      trigger: item,
      start: "top 90%", // 要素が上部から70%の位置で発火
      onEnter: () => {
        // 要素内に入ったら、js-showクラスをつける
        item.classList.add("js-show");
      },
    });
  });
  //  voice card
  gsap.fromTo(
    ".gsap-stagger_voice",
    {
      opacity: 0,
      x: 100,
    },
    {
      scrollTrigger: {
        trigger: ".p-voice__cards",
        start: "top 80%",
      },
      opacity: 1,
      x: 0,
      duration: 0.5,
      stagger: {
        each: 0.1,
      },
    }
  );

  // faq
  gsap.fromTo(
    ".gsap-stagger_faq",
    {
      opacity: 0,
      x: 100,
    },
    {
      scrollTrigger: {
        trigger: ".p-faq__content",
        start: "top 80%",
      },
      opacity: 1,
      x: 0,
      ease: "bounce.out",
      duration: 0.01,
      stagger: {
        each: 0.05,
      },
    }
  );
  gsap.fromTo(
    ".gsap-stagger_contact",
    {
      opacity: 0,
      x: 100,
    },
    {
      scrollTrigger: {
        trigger: ".p-contact__form",
        start: "top 80%",
      },
      opacity: 1,
      x: 0,
      duration: 0.5,
      stagger: {
        each: 0.1,
      },
    }
  );

  ScrollTrigger.matchMedia({
    // 768px以上の場合にアニメーションを実行
    "(min-width: 768px)": function () {
      gsap.fromTo(
        ".gsap-stagger_warries",
        {
          opacity: 0,
          y: 20,
          filter: "blur(10px)",
        },
        {
          scrollTrigger: {
            trigger: ".p-worries__contents",
            start: "top 80%",
          },
          filter: "blur(0px)",
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: {
            each: 0.2,
          },
        }
      );
      // function card
      gsap.fromTo(
        ".gsap-stagger_function",
        {
          opacity: 0,
          x: 100,
          y: 20,
        },
        {
          scrollTrigger: {
            trigger: ".p-functions__cards",
            start: "top 80%",
          },
          opacity: 1,
          x: 0,
          y: 0,
          duration: 0.5,
          stagger: {
            each: 0.1,
          },
        }
      );
    },
    "(max-width: 767px)": function () {},
  });

  // splitText
  const mySplitTitle = document.querySelectorAll(".gsap-split-title");
  const mySplitText = document.querySelectorAll(".gsap-split-text");

  const splitTile = new SplitText(mySplitTitle, {
    type: "words,chars",
  });
  gsap.from(splitTile.chars, {
    opacity: 0,
    x: -50,
    ease: "power3.out",
    stagger: 0.05, // 各単語を0.1秒ずつずらしてアニメーション
    delay: 0.5, // アニメーション開始までの遅延
  });

  const splitText = new SplitText(mySplitText, {
    type: "words,chars",
  });
  gsap.from(splitText.chars, {
    opacity: 0,
    x: -50,
    ease: "power3.out",
    stagger: 0.05, // 各単語を0.1秒ずつずらしてアニメーション
    delay: 1.1, // アニメーション開始までの遅延
  });
});
