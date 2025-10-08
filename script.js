let currentTab = 'players';
let allCollapsed = false;
let sortByMoney = true;

function switchTab(tab) {
  currentTab = tab;
  loadData();
}

function toggleAll() {
  const details = document.querySelectorAll('.player-details, .item-details');
  details.forEach(div => {
    div.style.display = allCollapsed ? 'block' : 'none';
  });
  allCollapsed = !allCollapsed;
  document.querySelector('.toggle-all').innerText =
    allCollapsed ? 'Összes kibontása' : 'Összes összecsukása';
}

function toggleSort() {
  sortByMoney = !sortByMoney;
  document.getElementById('sortMode').innerText = sortByMoney ? 'Pénz' : 'Db';
  loadData();
}

function loadData() {
  const id = document.getElementById('logId').value || 'FoGqwz6o';
  const proxyBase = 'https://proxy-server-75jo.onrender.com/proxy';
  const url = `${proxyBase}?id=${id}`;

  fetch(url)
    .then(res => res.json())
    .then(data => {
    const logs = data.logs;
      const summary = {};
      const earnings = {};
      const itemsTotal = {};
      const itemsCount = {};

      logs.forEach(log => {
        if (log.action !== 'SELL') return;
        const player = log.player.name;
        const item = log.items.name;
        const amount = log.amount;
        const price = log.prices?.[0]?.amount || 0;

        if (!summary[player]) summary[player] = {};
        if (!summary[player][item]) summary[player][item] = 0;
        summary[player][item] += amount;

        if (!earnings[player]) earnings[player] = {};
        if (!earnings[player][item]) earnings[player][item] = 0;
        earnings[player][item] += price;

        if (!itemsTotal[item]) itemsTotal[item] = 0;
        itemsTotal[item] += price;

        if (!itemsCount[item]) itemsCount[item] = 0;
        itemsCount[item] += amount;
      });

      const output = document.getElementById('output');
      output.innerHTML = '';

      if (currentTab === 'players') {
        const selectedItem = document.getElementById('itemFilter').value;

        const playerEntries = Object.entries(summary)
          .map(([player, items]) => {
            if (selectedItem === 'ALL') {
              let total = 0;
              for (const item in items) {
                total += earnings[player][item] || 0;
              }
              return { player, items, total };
            } else {
              const amount = items[selectedItem] || 0;
              const total = earnings[player]?.[selectedItem] || 0;
              return { player, items: { [selectedItem]: amount }, total };
            }
          })
          .filter(entry => selectedItem === 'ALL' || entry.items[selectedItem] > 0);

          playerEntries.sort((a, b) => {
            if (sortByMoney) {
              return (b.total || 0) - (a.total || 0);
            } else {
              const aCount = Object.values(a.items || {}).reduce((x, y) => x + (y || 0), 0);
              const bCount = Object.values(b.items || {}).reduce((x, y) => x + (y || 0), 0);
              return bCount - aCount;
            }
          });

        playerEntries.forEach(({ player, items, total }, index) => {
          const div = document.createElement('div');
          const header = document.createElement('h3');
          header.innerText = `${index + 1}. ${player} – ${total.toLocaleString('hu-HU', { minimumFractionDigits: 2 })} $`;
          div.appendChild(header);

          const ul = document.createElement('ul');
          const sortedItems = Object.entries(items).sort((a, b) => {
            if (sortByMoney) {
              const aMoney = earnings[player][a[0]] || 0;
              const bMoney = earnings[player][b[0]] || 0;
              return bMoney - aMoney;
            } else {
              return b[1] - a[1]; // db szerint
            }
          });
          
          sortedItems.forEach(([item, amount]) => {
            if (amount <= 0) return;
            const money = earnings[player][item] || 0;
          
            let itemId = item.toLowerCase().replace("minecraft:", "");
            itemId = itemId.replace(" ", "_");
            const img = document.createElement("img");
            img.src = `https://mc-icons.netlify.app/icons/${itemId}.png`;
            img.alt = item;
            img.width = 20;
            img.height = 20;
            img.style.verticalAlign = "middle";
            img.style.marginRight = "5px";
          
            const li = document.createElement('li');
            li.appendChild(img);
            li.append(`${item}: ${amount.toLocaleString('hu-HU')} db – ${money.toLocaleString('hu-HU', { minimumFractionDigits: 2 })} $`);
            ul.appendChild(li);
          });

          const details = document.createElement('div');
          details.className = 'player-details';
          details.appendChild(ul);
          div.appendChild(details);
          output.appendChild(div);
        });

        // Item szűrő legördülő feltöltése (csak ha üres)
        const filter = document.getElementById('itemFilter');
        if (filter.options.length <= 1) {
          const uniqueItems = Object.keys(itemsTotal).sort();
          uniqueItems.forEach(item => {
            const option = document.createElement('option');
            option.value = item;
            option.text = item;
            filter.appendChild(option);
          });
        }

      } else {
        const itemEntries = Object.entries(itemsTotal).map(([item, total]) => ({
          item,
          total,
          amount: itemsCount[item]
        }));

        itemEntries.sort((a, b) =>
          sortByMoney ? b.total - a.total : b.amount - a.amount
        );

        itemEntries.forEach(({ item, amount, total }) => {
          const div = document.createElement('div');
          const header = document.createElement('h3');

          let itemId = item.toLowerCase().replace("minecraft:", "");
          itemId = itemId.replace(" ", "_");
          const img = document.createElement("img");
          img.src = `https://mc-icons.netlify.app/icons/${itemId}.png`;
          img.alt = item;
          img.width = 20;
          img.height = 20;
          img.style.verticalAlign = "middle";
          img.style.marginRight = "5px";

          header.appendChild(img);
          header.append(`${item}: ${amount.toLocaleString('hu-HU')} db – ${total.toLocaleString('hu-HU', { minimumFractionDigits: 2 })} $`);
          div.appendChild(header);
          output.appendChild(div);
        });
      }
    });
}

loadData();