        // Disable right-click
        document.addEventListener('contextmenu', function(e) {
            e.preventDefault();
            alert('Right-click is disabled to protect content');
          });
          
          // Disable keyboard shortcuts
          document.addEventListener('keydown', function(e) {
            // Disable F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U
            if (e.key === 'F12' || 
                (e.ctrlKey && e.shiftKey && e.key === 'I') || 
                (e.ctrlKey && e.shiftKey && e.key === 'J') || 
                (e.ctrlKey && e.key === 'U')) {
              e.preventDefault();
              alert('Developer tools are disabled');
            }
          });
          
          // Detect dev tools opening
          (function() {
            var devtools = { open: false };
            var threshold = 160;
            var emitEvent = function(state) {
              if(state === 'open') {
                alert('Developer tools detected!');
                window.location.href = 'about:blank';
              }
            };
            
            setInterval(function() {
              var widthThreshold = window.outerWidth - window.innerWidth > threshold;
              var heightThreshold = window.outerHeight - window.innerHeight > threshold;
              var orientation = widthThreshold ? 'vertical' : 'horizontal';
              
              if(!(heightThreshold && widthThreshold) && 
                ((window.Firebug && window.Firebug.chrome && window.Firebug.chrome.isInitialized) || 
                 widthThreshold || heightThreshold)) {
                if(!devtools.open) {
                  emitEvent('open');
                  devtools.open = true;
                }
              } else {
                devtools.open = false;
              }
            }, 500);
          })();
        