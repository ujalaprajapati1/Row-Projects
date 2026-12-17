/**
 * Maa Kapileshwari Bhawani Digital Library - Main JavaScript File
 * Handles: Sticky Header, Mobile Drawer Nav, Scroll Reveal, Lightbox Gallery, 
 * WhatsApp Enquiry Dispatch, and Integrated Complaint Menu Dispatch System.
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================
       1. STICKY HEADER & NAV SCROLL EFFECT
       ========================================== */
    const header = document.querySelector('header');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        // Add scroll class to header
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Active link mapping based on scroll position
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });

    /* ==========================================
       2. MOBILE HAMBURGER MENU
       ========================================== */
    const hamburger = document.querySelector('.hamburger');
    const navLinksContainer = document.querySelector('.nav-links');
    const navItems = document.querySelectorAll('.nav-links a, .nav-cta');

    const toggleMenu = () => {
        hamburger.classList.toggle('active');
        navLinksContainer.classList.toggle('active');
        // Prevent body scroll when menu is active
        if (navLinksContainer.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    };

    hamburger.addEventListener('click', toggleMenu);

    // Close menu when clicking nav links
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            if (navLinksContainer.classList.contains('active')) {
                toggleMenu();
            }
        });
    });

    /* ==========================================
       3. INTERSECTION OBSERVER FOR SCROLL REVEALS
       ========================================== */
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Unobserve after animating once
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    /* ==========================================
       4. INTERACTIVE GALLERY LIGHTBOX MODAL
       ========================================== */
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightboxModal = document.querySelector('.lightbox-modal');
    const lightboxImg = document.querySelector('.lightbox-img');
    const lightboxCaption = document.querySelector('.lightbox-caption');
    const lightboxClose = document.querySelector('.lightbox-close');

    if (galleryItems.length > 0 && lightboxModal) {
        galleryItems.forEach(item => {
            item.addEventListener('click', () => {
                const img = item.querySelector('img');
                const title = item.querySelector('h4').textContent;
                const category = item.querySelector('p').textContent;

                lightboxImg.src = img.src;
                lightboxImg.alt = img.alt;
                lightboxCaption.innerHTML = `<strong>${title}</strong> — ${category}`;
                
                lightboxModal.classList.add('active');
                document.body.style.overflow = 'hidden'; // Lock background scroll
            });
        });

        const closeLightbox = () => {
            lightboxModal.classList.remove('active');
            if (!navLinksContainer.classList.contains('active')) {
                document.body.style.overflow = ''; // Restore scroll
            }
        };

        lightboxClose.addEventListener('click', closeLightbox);
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) {
                closeLightbox();
            }
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightboxModal.classList.contains('active')) {
                closeLightbox();
            }
        });
    }

    /* ==========================================
       5. WHATSAPP ENQUIRY FORM DISPATCH
       ========================================== */
    const inquiryForm = document.getElementById('inquiryForm');
    const toastModal = document.querySelector('.toast-modal');
    const targetLibraryNumber = '919125199829'; // Target Management Number

    if (inquiryForm) {
        inquiryForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Get form values
            const name = document.getElementById('name').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const shift = document.getElementById('shift').value;
            const message = document.getElementById('message').value.trim();

            // Construct Bilingual Message body
            const messageText = 
`नमस्कार *Maa Kapileshwari Bhawani Digital Library*, 

मैं लाइब्रेरी में प्रवेश और सीट उपलब्धता के संबंध में पूछताछ करना चाहता हूँ।

📋 *पूछताछ विवरण (Enquiry Details):*
──────────────────────
👤 *नाम (Name):* ${name}
📞 *मोबाइल (Phone):* ${phone}
⏰ *पसंदीदा शिफ्ट (Shift):* ${shift}
✉️ *संदेश (Message):* ${message || 'कोई संदेश नहीं (None)'}
──────────────────────
कृपया मुझे जल्द से जल्द संपर्क करें। धन्यवाद!`;

            // URL Encode the text
            const encodedText = encodeURIComponent(messageText);
            const whatsappUrl = `https://wa.me/${targetLibraryNumber}?text=${encodedText}`;

            // Show Custom Toast Success Popup
            if (toastModal) {
                const toastText = toastModal.querySelector('span');
                if (toastText) {
                    toastText.textContent = "Redirecting to WhatsApp Enquiry Portal...";
                }
                toastModal.classList.add('active');
                
                // Redirect user after 2 seconds
                setTimeout(() => {
                    toastModal.classList.remove('active');
                    window.open(whatsappUrl, '_blank');
                }, 2000);
            } else {
                window.open(whatsappUrl, '_blank');
            }

            // Reset form
            inquiryForm.reset();
        });
    }

    /* ==========================================
       6. COMPLAINT MENU FORM HANDLER & WHATSAPP DISPATCH
       ========================================== */
    const complaintForm = document.getElementById('complaintForm');

    if (complaintForm) {
        complaintForm.addEventListener('submit', (event) => {
            event.preventDefault();

            // Extract values from layout nodes
            const compName = document.getElementById('compName').value.trim();
            const compDesk = document.getElementById('compDesk').value.trim();
            const compShift = document.getElementById('compShift').value;
            const compCategory = document.getElementById('compCategory').value;
            const compDetails = document.getElementById('compDetails').value.trim();

            // Structured formatting for admin alert dispatch
            const operationalReportMessage = 
`🚨 *NEW STUDENT COMPLAINT REGISTERED* 🚨
*Maa Kapileshwari Bhawani Digital Library*

Management Support desk pipeline alert log:

👤 *Student Name:* ${compName}
🪑 *Desk / Cabin Ref:* ${compDesk}
⏰ *Allocated Shift:* ${compShift}
📁 *Issue Category:* ${compCategory}

📝 *Grievance Description:*
"${compDetails}"

──────────────────────
*Status:* Action Required ASAP
*Logged via Web Portal:* MKB Library Self Study Zone`;

            // URI Encoding configuration
            const securePayloadString = encodeURIComponent(operationalReportMessage);
            const redirectGatewayUrl = `https://wa.me/${targetLibraryNumber}?text=${securePayloadString}`;

            // Trigger visual response feedback loop using existing toast modal
            if (toastModal) {
                const toastText = toastModal.querySelector('span');
                if (toastText) {
                    toastText.textContent = "Processing Complaint Menu Data... Redirecting to Support Desk.";
                }
                toastModal.classList.add('active');
                
                setTimeout(() => {
                    toastModal.classList.remove('active');
                    window.open(redirectGatewayUrl, '_blank');
                }, 2000);
            } else {
                window.open(redirectGatewayUrl, '_blank');
            }

            // Flush data loop parameters
            complaintForm.reset();
        });
    }

    /* ==========================================
       7. DYNAMIC CURRENT YEAR FOR FOOTER
       ========================================== */
    const currentYearSpan = document.getElementById('currentYear');
    if (currentYearSpan) {
        currentYearSpan.textContent = new Date().getFullYear();
    }
});