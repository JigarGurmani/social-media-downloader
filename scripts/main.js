// Main JavaScript for SocialMediaDL Website
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const downloadBtn = document.getElementById('download-btn');
    const videoUrlInput = document.getElementById('video-url');
    const faqQuestions = document.querySelectorAll('.faq-question');
    const recaptchaWidget = document.querySelector('.g-recaptcha');
    
    // Download button functionality
    downloadBtn.addEventListener('click', function(e) {
        e.preventDefault();
        const url = videoUrlInput.value.trim();
        
        // Check if reCAPTCHA is verified
        const recaptchaResponse = grecaptcha.getResponse();
        if (!recaptchaResponse) {
            showError('Please verify that you are not a robot');
            return;
        }
        
        if (!url) {
            showError('Please enter a video URL');
            return;
        }
        
        if (!isValidUrl(url)) {
            showError('Please enter a valid URL');
            return;
        }
        
        processDownload(url, new VideoDownloader());
    });
    
    // FAQ accordion functionality
    faqQuestions.forEach(question => {
        question.addEventListener('click', function() {
            const answer = this.nextElementSibling;
            const isOpen = answer.classList.contains('open');
            
            // Close all answers
            document.querySelectorAll('.faq-answer').forEach(ans => {
                ans.classList.remove('open');
            });
            
            // Open clicked answer if it wasn't open
            if (!isOpen) {
                answer.classList.add('open');
                // Scroll to answer for better UX on mobile
                if (window.innerWidth <= 768) {
                    answer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
            }
        });
    });
    
    // Validate URL format
    function isValidUrl(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }
    
    // Show error message
    function showError(message) {
        // Create error element if it doesn't exist
        let errorEl = document.querySelector('.error-message');
        if (!errorEl) {
            errorEl = document.createElement('div');
            errorEl.className = 'error-message';
            errorEl.style.cssText = `
                background-color: #f8d7da;
                color: #721c24;
                padding: 1rem;
                border-radius: var(--border-radius);
                margin: 1rem 0;
                text-align: center;
                border: 1px solid #f5c6cb;
            `;
            videoUrlInput.parentNode.insertBefore(errorEl, videoUrlInput.nextSibling);
        }
        errorEl.textContent = message;
        
        // Remove error after 5 seconds
        setTimeout(() => {
            errorEl.remove();
        }, 5000);
    }
    
    // Process download (real implementation)
    async function processDownload(url, downloader) {
        // Show loading state
        downloadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        downloadBtn.disabled = true;
        
        try {
            // Process the download
            const result = await downloader.processDownload(url);
            
            // Reset reCAPTCHA after successful download
            grecaptcha.reset();
            
            // Show results based on platform
            showDownloadResults(url, result);
        } catch (error) {
            // Reset reCAPTCHA on error
            grecaptcha.reset();
            
            // Show error
            showError(error.message);
            
            // Reset button
            downloadBtn.innerHTML = '<i class="fas fa-download"></i> Download';
            downloadBtn.disabled = false;
        }
    }
    
    // Show download results (real implementation)
    function showDownloadResults(url, result) {
        // Reset button
        const downloadBtn = document.getElementById('download-btn');
        downloadBtn.innerHTML = '<i class="fas fa-download"></i> Download';
        downloadBtn.disabled = false;
        
        // Determine platform from URL
        const platform = result.platform || detectPlatform(url);
        
        // Create results modal
        const modal = document.createElement('div');
        modal.className = 'download-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-labelledby', 'modal-title');
        modal.setAttribute('aria-describedby', 'modal-description');
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close-modal" role="button" tabindex="0" aria-label="Close dialog">&times;</span>
                <h2 id="modal-title">Download Ready!</h2>
                <p id="modal-description">Your ${platform} video is ready to download</p>
                <div class="download-info">
                    <p><strong>Title:</strong> ${result.title || 'Video from ' + platform}</p>
                    <p><strong>Duration:</strong> ${result.duration || 'Unknown'}</p>
                    <p><strong>Quality:</strong> ${result.quality === 'hd' ? 'HD (1080p)' : result.quality.toUpperCase()}</p>
                    <p><strong>File Size:</strong> ${result.fileSize || 'Unknown'}</p>
                </div>
                <div class="download-actions">
                    <button class="btn btn-primary download-now" data-url="${result.downloadUrl}">
                        <i class="fas fa-download"></i> Download Now
                    </button>
                    <button class="btn btn-secondary copy-link" data-url="${result.downloadUrl}">
                        <i class="fas fa-copy"></i> Copy Link
                    </button>
                </div>
                <p class="disclaimer">By downloading, you agree to our Terms of Service. Content is downloaded directly from ${platform}.</p>
            </div>
        `;
        
        // Add modal to page
        document.body.appendChild(modal);
        
        // Trigger animation
        setTimeout(() => {
            modal.classList.add('active');
        }, 10);
        
        // Close modal functionality
        const closeBtn = modal.querySelector('.close-modal');
        closeBtn.addEventListener('click', closeModal);
        closeBtn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                closeModal();
            }
        });
        
        // Close when clicking outside modal
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
        
        // Close with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                closeModal();
            }
        });
        
        // Download button functionality
        const downloadNowBtn = modal.querySelector('.download-now');
        downloadNowBtn.addEventListener('click', () => {
            const downloadUrl = downloadNowBtn.getAttribute('data-url');
            // In a real implementation, this would trigger the actual download
            // downloader.triggerDownload(downloadUrl, `video_${Date.now()}.mp4`);
            
            // For demonstration, show a success message
            showDownloadSuccess(platform);
        });
        
        // Copy link functionality
        const copyLinkBtn = modal.querySelector('.copy-link');
        copyLinkBtn.addEventListener('click', () => {
            const downloadUrl = copyLinkBtn.getAttribute('data-url');
            navigator.clipboard.writeText(downloadUrl).then(() => {
                // Show success message
                const originalText = copyLinkBtn.innerHTML;
                copyLinkBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
                setTimeout(() => {
                    copyLinkBtn.innerHTML = originalText;
                }, 2000);
            }).catch(err => {
                console.error('Failed to copy link: ', err);
                alert('Failed to copy link. Please try again.');
            });
        });
        
        // Focus management for accessibility
        closeBtn.focus();
        
        // Function to close modal
        function closeModal() {
            modal.classList.remove('active');
            setTimeout(() => {
                modal.remove();
            }, 300);
        }
    }
    
    // Show download success message
    function showDownloadSuccess(platform) {
        // Create success message element
        const successMessage = document.createElement('div');
        successMessage.className = 'download-success-message';
        successMessage.innerHTML = `
            <div class="success-content">
                <i class="fas fa-check-circle success-icon"></i>
                <h3>Download Started!</h3>
                <p>Your ${platform} video download has started.</p>
                <p>In a real implementation, the file would download automatically.</p>
                <button class="btn btn-primary close-message">Close</button>
            </div>
        `;
        
        // Add to modal
        const modalContent = document.querySelector('.modal-content');
        modalContent.innerHTML = '';
        modalContent.appendChild(successMessage);
        
        // Add close functionality
        const closeBtn = successMessage.querySelector('.close-message');
        closeBtn.addEventListener('click', () => {
            document.querySelector('.download-modal').remove();
        });
    }
    
    // Detect platform from URL
    function detectPlatform(url) {
        if (url.includes('tiktok.com')) return 'TikTok';
        if (url.includes('instagram.com')) return 'Instagram';
        if (url.includes('youtube.com') || url.includes('youtu.be')) return 'YouTube';
        if (url.includes('facebook.com') || url.includes('fb.com')) return 'Facebook';
        if (url.includes('twitter.com') || url.includes('x.com')) return 'Twitter';
        if (url.includes('pinterest.com')) return 'Pinterest';
        return 'Social Media';
    }
    
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Lazy loading for images
    const lazyImages = document.querySelectorAll('img[data-src]');
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.add('loaded');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        lazyImages.forEach(img => imageObserver.observe(img));
    } else {
        // Fallback for older browsers
        lazyImages.forEach(img => {
            img.src = img.dataset.src;
            img.classList.add('loaded');
        });
    }
    
    // Add fade-in animation to sections when they come into view
    const fadeElements = document.querySelectorAll('.feature-card, .platform-card, .step');
    if ('IntersectionObserver' in window) {
        const fadeObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in');
                    observer.unobserve(entry.target);
                }
            });
        });
        
        fadeElements.forEach(el => fadeObserver.observe(el));
    }
});

// reCAPTCHA callback function
function onRecaptchaSuccess() {
    // This function is called when reCAPTCHA is successfully verified
    console.log('reCAPTCHA verified successfully');
}

// Service Worker Registration for PWA capabilities
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
        .then(function(registration) {
            console.log('ServiceWorker registration successful with scope: ', registration.scope);
        })
        .catch(function(err) {
            console.log('ServiceWorker registration failed: ', err);
        });
    });
}

// Performance monitoring
window.addEventListener('load', function() {
    // Log performance metrics
    if (typeof performance !== 'undefined' && performance.timing) {
        const perfData = performance.timing;
        const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
        console.log(`Page loaded in ${pageLoadTime} milliseconds`);
    }
});