document.addEventListener('DOMContentLoaded', () => {
  let items = JSON.parse(localStorage.getItem('items') || '[{"id":1705312800000,"title":"Classic Margherita Pizza","url":"https://www.loveandlemons.com/margherita-pizza/","date":"2024-01-15","saved":true},{"id":1705226400000,"title":"Thai Green Curry Chicken","url":"https://www.maangchi.com/recipe/green-curry","date":"2024-01-14","saved":true},{"id":1705140000000,"title":"French Onion Soup","url":"https://www.bonappetit.com/recipe/french-onion-soup","date":"2024-01-13","saved":false},{"id":1705053600000,"title":"Chocolate Lava Cake","url":"https://www.seriouseats.com/chocolate-lava-cake-recipe","date":"2024-01-12","saved":true},{"id":1704967200000,"title":"Korean Beef Bulgogi","url":"https://www.koreanbapsang.com/bulgogi-korean-bbq-beef/","date":"2024-01-11","saved":false},{"id":1704880800000,"title":"Mediterranean Quinoa Salad","url":"https://www.cookingclassy.com/mediterranean-quinoa-salad/","date":"2024-01-10","saved":true}]');

  const form = document.getElementById('recipeForm');
  const input = document.getElementById('recipeInput');
  const list = document.getElementById('recipeList');
  const extractBtn = document.getElementById('extractBtn');
  const printBtn = document.getElementById('printBtn');
  const clearBtn = document.getElementById('clearBtn');
  const loadingDiv = document.getElementById('loading');
  const messageDiv = document.getElementById('message');

  function saveItems() {
    localStorage.setItem('items', JSON.stringify(items));
  }

  function renderItems() {
    list.innerHTML = '';
    items.forEach(item => {
      const card = document.createElement('div');
      card.className = 'recipe-card';
      if (item.saved) {
        const indicator = document.createElement('div');
        indicator.className = 'saved-indicator';
        card.appendChild(indicator);
      }
      
      const title = document.createElement('h3');
      title.textContent = item.title;
      
      const date = document.createElement('p');
      date.textContent = `Added: ${item.date} | Source: ${new URL(item.url).hostname}`;
      
      const actions = document.createElement('div');
      actions.className = 'card-actions';
      
      const toggleBtn = document.createElement('button');
      toggleBtn.className = 'card-btn';
      toggleBtn.textContent = item.saved ? 'Unsave' : 'Save';
      toggleBtn.addEventListener('click', () => toggleItem(item.id));
      
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'card-btn delete';
      deleteBtn.textContent = 'Delete';
      deleteBtn.addEventListener('click', () => deleteItem(item.id));
      
      actions.appendChild(toggleBtn);
      actions.appendChild(deleteBtn);
      
      card.appendChild(title);
      card.appendChild(date);
      card.appendChild(actions);
      list.appendChild(card);
    });
  }

  function addItem(title, url) {
    const newItem = {
      id: Date.now(),
      title: title,
      url: url || 'https://www.example.com/recipe',
      date: new Date().toISOString().split('T')[0],
      saved: true
    };
    items.unshift(newItem);
    saveItems();
    renderItems();
    showMessage('Recipe rescued successfully!', 'success');
  }

  function deleteItem(id) {
    items = items.filter(i => i.id !== id);
    saveItems();
    renderItems();
    showMessage('Recipe deleted', 'success');
  }

  function toggleItem(id) {
    const item = items.find(i => i.id === id);
    if (item) {
      item.saved = !item.saved;
      saveItems();
      renderItems();
      showMessage(item.saved ? 'Recipe saved to box' : 'Removed from saved', 'success');
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = input.value.trim();
    if (value) {
      if (value.startsWith('http')) {
        addItem('Manual Entry: ' + value.substring(0, 30) + '...', value);
      } else {
        addItem(value, 'https://www.allrecipes.com/search?q=' + encodeURIComponent(value));
      }
      input.value = '';
    }
  });

  extractBtn.addEventListener('click', () => {
    loadingDiv.classList.remove('hidden');
    chrome.runtime.sendMessage({action: "extractRecipe"}, (response) => {
      loadingDiv.classList.add('hidden');
      if (response && response.title) {
        addItem(response.title, response.url || window.location.href);
      } else {
        showMessage('Failed to extract recipe from this page', 'error');
      }
    });
  });

  printBtn.addEventListener('click', () => {
    window.print();
  });

  clearBtn.addEventListener('click', () => {
    if (confirm('Clear your entire recipe box? This cannot be undone.')) {
      items = [];
      saveItems();
      renderItems();
      showMessage('All recipes cleared', 'success');
    }
  });

  function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = 'message ' + type;
    setTimeout(() => {
      messageDiv.textContent = '';
      messageDiv.className = 'message';
    }, 3000);
  }

  renderItems();
});