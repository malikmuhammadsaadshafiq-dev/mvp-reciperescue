chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "extractRecipe") {
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      if (tabs[0]) {
        chrome.scripting.executeScript({
          target: {tabId: tabs[0].id},
          func: extractRecipeData,
        }, (results) => {
          if (chrome.runtime.lastError) {
            sendResponse({error: chrome.runtime.lastError.message});
          } else if (results && results[0]) {
            sendResponse(results[0].result);
          } else {
            sendResponse({error: "No data extracted"});
          }
        });
      } else {
        sendResponse({error: "No active tab"});
      }
    });
    return true;
  }
});

function extractRecipeData() {
  const jsonLd = document.querySelector('script[type="application/ld+json"]');
  let title = document.querySelector('h1')?.textContent?.trim() || 'Untitled Recipe';
  let ingredients = [];
  let url = window.location.href;
  
  if (jsonLd) {
    try {
      const data = JSON.parse(jsonLd.textContent);
      if (data['@type'] === 'Recipe' || (Array.isArray(data['@graph']) && data['@graph'].some(item => item['@type'] === 'Recipe'))) {
        const recipe = data['@type'] === 'Recipe' ? data : data['@graph'].find(item => item['@type'] === 'Recipe');
        if (recipe.name) title = recipe.name;
        if (recipe.recipeIngredient) ingredients = recipe.recipeIngredient;
      }
    } catch (e) {
      console.error('JSON-LD parse error:', e);
    }
  }
  
  if (ingredients.length === 0) {
    const selectors = [
      '[itemprop="recipeIngredient"]',
      '.ingredient',
      '.wprm-recipe-ingredient',
      '.recipe-ingredient'
    ];
    selectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      if (elements.length > 0) {
        ingredients = Array.from(elements).map(el => el.textContent.trim()).filter(text => text.length > 0);
      }
    });
  }
  
  return {title, ingredients, url};
}