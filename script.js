document.addEventListener('DOMContentLoaded', () => {

    // --- 1. تبديل اللغة (محدث لدعم زر الموبايل الجديد) ---
    const langButtons = document.querySelectorAll('#lang-toggle-btn, #mobile-lang-toggle-btn');
    const htmlEl = document.documentElement;
    const bodyEl = document.body;

    const handleLangToggle = () => {
        const isCurrentlyArabic = htmlEl.lang === 'ar';
        const pcBtnText = document.querySelector('#lang-toggle-btn .lang-switcher-text');
        const mobileBtnText = document.querySelector('#mobile-lang-toggle-btn .lang-switcher-text');

        if (isCurrentlyArabic) { 
            htmlEl.lang = 'en';
            bodyEl.classList.remove('lang-ar');
            bodyEl.classList.add('lang-en');
            if (pcBtnText) pcBtnText.textContent = 'Arabic';
            if (mobileBtnText) mobileBtnText.textContent = 'Arabic';
            console.log('Switched to English text');
        } else { 
            htmlEl.lang = 'ar';
            bodyEl.classList.remove('lang-en');
            bodyEl.classList.add('lang-ar');
            if (pcBtnText) pcBtnText.textContent = 'English';
            if (mobileBtnText) mobileBtnText.textContent = 'English';
            console.log('Switched to Arabic text');
        }
    };

    if (langButtons.length > 0) {
        langButtons.forEach(btn => {
            btn.addEventListener('click', handleLangToggle);
        });
        const pcBtnText = document.querySelector('#lang-toggle-btn .lang-switcher-text');
        const mobileBtnText = document.querySelector('#mobile-lang-toggle-btn .lang-switcher-text');
        const initialText = htmlEl.lang === 'ar' ? 'English' : 'Arabic';
        if (pcBtnText) pcBtnText.textContent = initialText;
        if (mobileBtnText) mobileBtnText.textContent = initialText;
    }

    // --- 2. فتح/إغلاق عناصر الخدمات ---
    // (الكود كما هو - لا تغيير. الدالة نفسها موجودة في الأسفل)

    // --- 3. حركة شريط العملاء ---
     const marqueeContent = document.querySelector('.marquee-content');
     if (marqueeContent) {
         const wrapper = document.querySelector('.marquee-wrapper');
         if (wrapper) {
             wrapper.addEventListener('mouseenter', () => {
                 marqueeContent.style.animationPlayState = 'paused';
             });
             wrapper.addEventListener('mouseleave', () => {
                  marqueeContent.style.animationPlayState = 'running';
             });
         }
     }

 // --- 4. إخفاء/إظهار الهيدر عند التمرير ---
     let lastScrollTop = 0;
     const header = document.querySelector('.main-header');
     const scrollThreshold = 100;
     const heroSection = document.querySelector('.hero-section'); 

     const setHeroPadding = () => {
         if (header && heroSection) {
             const headerHeight = header.offsetHeight;
             heroSection.style.paddingTop = `${headerHeight}px`;
         }
     };
     setHeroPadding();
     window.addEventListener('resize', setHeroPadding);
     window.addEventListener('scroll', function() {
       let currentScroll = window.pageYOffset || document.documentElement.scrollTop;
       if (header) {
         if (currentScroll > lastScrollTop && currentScroll > scrollThreshold) {
           bodyEl.classList.add('scrolled-down');
         } else {
            bodyEl.classList.remove('scrolled-down');
         }
       }
       lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
     }, false);
     
    // --- 5. تأثير الظهور عند التمرير للأقسام ---
    const setupIntersectionObserver = () => {
         if (window.sectionObserver) {
             window.sectionObserver.disconnect();
         }
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    entry.target.style.transition = 'opacity 0.8s ease-out, transform 0.8s ease-out';
                    const delay = entry.target.dataset.delay;
                    if (delay) {
                        entry.target.style.transitionDelay = delay;
                    }
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1
        });
         window.sectionObserver = observer;
        document.querySelectorAll('.fade-in').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'none';
            el.style.transitionDelay = '0s';
            observer.observe(el);
        });
    };
    setupIntersectionObserver();

    // --- 6. قائمة الموبايل (محدثة لزر الإغلاق الجديد) ---
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const menuCloseBtn = document.getElementById('mobile-menu-close'); 
    const closeMenu = () => {
        menuToggle.classList.remove('open');
        mobileMenu.classList.remove('open');
        bodyEl.classList.remove('no-scroll');
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
    };
    const openMenu = () => {
        menuToggle.classList.add('open');
        mobileMenu.classList.add('open');
        bodyEl.classList.add('no-scroll');
        menuToggle.setAttribute('aria-expanded', 'true');
        mobileMenu.setAttribute('aria-hidden', 'false');
    };
    if(menuToggle && mobileMenu && menuCloseBtn) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = menuToggle.classList.contains('open');
            if (!isOpen) {
                openMenu();
            }
        });
        menuCloseBtn.addEventListener('click', closeMenu);
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeMenu);
        });
    }

  // --- 7. منطق عارض الصور (Carousel) [محدث لـ 3 شرائح + إيقاف الهوفر] ---
    const carouselTrack = document.querySelector('.carousel-track');
    const carouselWrapper = document.querySelector('.carousel-wrapper'); 
    
    if (carouselTrack && carouselWrapper) { 
        const slides = Array.from(carouselTrack.children); // سيجد 3 شرائح
        const paginationContainer = document.querySelector('.carousel-pagination');
        
        let slideWidth = slides.length > 0 ? slides[0].getBoundingClientRect().width : 0;
        let currentSlide = 0;
        let autoPlayInterval;
        const dots = [];

        // --- أ. إنشاء نقاط التنقل ---
        if (paginationContainer) {
            paginationContainer.innerHTML = '';
        }

        slides.forEach((slide, index) => {
            const dot = document.createElement('button');
            dot.classList.add('pagination-dot');
            if (index === 0) dot.classList.add('active');
            
            dot.addEventListener('click', () => {
                moveToSlide(index);
                resetAutoPlay(); 
            });
            
            if (paginationContainer) {
                paginationContainer.appendChild(dot);
            }
            dots.push(dot);
        });

        // --- ب. دالة الانتقال ---
        const moveToSlide = (slideIndex) => {
            if (!slides[slideIndex]) return; 
            
            // إعادة حساب العرض (مهم للاستجابة للشاشات)
            slideWidth = slides[0].getBoundingClientRect().width;
            
            carouselTrack.style.transform = 'translateX(-' + (slideWidth * slideIndex) + 'px)';
            currentSlide = slideIndex;

            // تحديث النقطة النشطة
            dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === currentSlide);
            });
        };

        // --- ج. دالة التشغيل التلقائي ---
        const playAuto = () => {
            if (slides.length <= 1) return; 
            clearInterval(autoPlayInterval); 
            autoPlayInterval = setInterval(() => {
                let nextSlide = currentSlide + 1;
                
                // العودة للبداية (عند 3 شرائح)
                if (nextSlide >= slides.length) {
                    nextSlide = 0; 
                }
                
                moveToSlide(nextSlide);
            }, 3000); // 3 ثواني
        };
        
        const resetAutoPlay = () => {
            clearInterval(autoPlayInterval); 
            playAuto(); 
        };

        // --- د. معالجة تغيير حجم الشاشة ---
        window.addEventListener('resize', () => {
            if (slides.length > 0) {
                // فقط أعد حساب العرض وانتقل للشريحة الحالية
                moveToSlide(currentSlide);
            }
        });

        // --- هـ. [جديد] إيقاف وتشغيل الحركة عند التمرير ---
        carouselWrapper.addEventListener('mouseenter', () => {
            clearInterval(autoPlayInterval);
        });
        
        carouselWrapper.addEventListener('mouseleave', () => {
            playAuto();
        });
        
        // --- و. بدء التشغيل ---
        playAuto();
    }
    // --- نهاية القسم 7 ---


    // --- 8. أنيميشن عداد الأرقام (Counter) [تحديث RTL Suffix] ---
    const counterSection = document.querySelector('.framer-fru8lp');
    
    if (counterSection) {
        const counters = [
            { selector: '.framer-ap9h0b-container .framer-etnrh3-container div', end: 50, suffix: '+' },
            { selector: '.framer-65r8v1-container .framer-etnrh3-container div', end: 95, suffix: '٪' },
            { selector: '.framer-6yz8gd-container .framer-rnq1xt-container div', end: 300, suffix: '+' },
            { selector: '.framer-3r6m9g-container .framer-rnq1xt-container div', end: 6, suffix: 'K+' }, 
            { selector: '.framer-c5j3qk-container .framer-rnq1xt-container div', end: 2.5, suffix: 'k', decimals: 1 }, 
            { selector: '.framer-yy8zy-container .framer-rnq1xt-container div', end: 1, suffix: 'K+' }, 
            { selector: '.framer-ucq894-container .framer-rnq1xt-container div', end: 8.5, suffix: 'K+', decimals: 1 }, 
            { selector: '.framer-xqet7u-container .framer-rnq1xt-container div', end: 250, suffix: '+' }
        ];

        const animateCountUp = (el, end, suffix = '', decimals = 0, duration = 2000) => {
            let startTime = null;
            let start = 0; 
            const step = (timestamp) => {
                if (!startTime) startTime = timestamp;
                const progress = Math.min((timestamp - startTime) / duration, 1);
                let currentNum = progress * (end - start) + start;
                let numStr;
                if (decimals > 0) {
                    numStr = currentNum.toFixed(decimals);
                } else {
                    numStr = Math.floor(currentNum);
                }
                el.textContent = numStr + suffix;
                if (progress < 1) {
                    requestAnimationFrame(step);
                } else {
                     if (decimals > 0) {
                        el.textContent = end.toFixed(decimals) + suffix;
                    } else {
                        el.textContent = end + suffix;
                    }
                }
            };
            requestAnimationFrame(step);
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    counters.forEach(counter => {
                        const el = document.querySelector(counter.selector);
                        if (el) {
                            try {
                                animateCountUp(el, counter.end, counter.suffix || '', counter.decimals || 0);
                            } catch(e) {
                                console.error("Counter animation failed for", el, e);
                            }
                        }
                    });
                    observer.unobserve(counterSection); 
                }
            });
        }, {
            threshold: 0.3 
        });

        observer.observe(counterSection);
    }
    // --- نهاية كود عداد الأرقام ---

    
    // =======================================================
    // --- 9. [جديد] ربط نموذج الاتصال بـ Google Sheets ---
    // =======================================================
    const contactForm = document.querySelector('.contact-form');
    
    if (contactForm) {
        // !!! هام جداً !!!
        // استبدل هذا الرابط بالرابط الذي نسخته من Google Apps Script
        const scriptURL = 'https://script.google.com/macros/s/AKfycbzcYlI4ruZX3J7giZIcd5Z8TaRv-ddc5g2bDOt3kFc-dI2g4Wry07cgRU48j6nJjR69cQ/exec';
        // !!! هام جداً !!!
        
        const submitButton = contactForm.querySelector('button[type="submit"]');
        const originalButtonText = submitButton.textContent;

        contactForm.addEventListener('submit', function(e) {
            e.preventDefault(); // منع الإرسال التقليدي للنموذج
            
            const formData = new FormData(this);
            const data = Object.fromEntries(formData.entries());

            // تعطيل الزر وإظهار رسالة "جاري الإرسال"
            submitButton.disabled = true;
            submitButton.textContent = '...جاري الإرسال';

            fetch(scriptURL, {
                method: 'POST',
                mode: 'cors', // لا تستخدم 'no-cors' هنا لأننا نريد قراءة الرد
                headers: {
                    'Content-Type': 'application/json',
                },
                // تحويل البيانات إلى نص JSON لإرسالها
                body: JSON.stringify(data), 
            })
            .then(response => response.json()) // قراءة الرد كـ JSON
            .then(result => {
                console.log('Success:', result);
                
                // إظهار رسالة النجاح
                submitButton.textContent = 'تم الإرسال بنجاح!';
                contactForm.reset(); // تفريغ الحقول
                
                // إعادة الزر لوضعه الطبيعي بعد 3 ثوانٍ
                setTimeout(() => {
                    submitButton.disabled = false;
                    submitButton.textContent = originalButtonText;
                }, 3000);
            })
            .catch(error => {
                console.error('Error!', error.message);
                
                // إظهار رسالة الخطأ
                submitButton.textContent = 'حدث خطأ، حاول مرة أخرى';
                submitButton.disabled = false; // إعادة تفعيل الزر عند الخطأ
            });
        });
    }
    // --- نهاية كود ربط النموذج ---


}); // <-- !! هذا هو القوس الختامي لـ DOMContentLoaded !!

// --- الدالة الخاصة بفتح/إغلاق الخدمات ---
// (يجب أن تكون خارج المستمع لتكون متاحة للـ HTML onclick)
function toggleServiceItem(item) {
     if (!item) return;
     const currentlyOpen = item.classList.contains('open');
     
     document.querySelectorAll('.service-item.open').forEach(openItem => {
         if (openItem !== item) {
             openItem.classList.remove('open');
         }
     });
     
     item.classList.toggle('open', !currentlyOpen);
}