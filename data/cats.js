// 貓貓冊：12 隻。前 9 隻是畫出來的，藏在各站、店家和茶葉占卜裡；後 3 隻是 2026-11-30 真的在水柳腳遇到的，在水柳角68 那一頁的照片裡
// coat：[底色, 花色, 花紋]。story/road 是躲在哪一頁：[站, 那一頁的 head] 或 [站, 路上那個東西的 name]
export const CATS = [
  { id: 'roof', name: '屋頂的貓', pose: 'loaf', coat: ['#e9a14f', '#b96d2a', 'tabby'], say: '整晚沒睡，因為看別人做茶比較有趣。', hint: '首頁那條街，抬頭看' },
  { id: 'row', name: '曬石牆的貓', pose: 'sleep', coat: ['#a9a59b', '#6d6a63', 'tabby'], say: '石頭白天曬過太陽，晚上躺起來還是熱的。', hint: '老街，走得很慢的那一頁', story: ['p4', '慢慢走這兩百公尺'] },
  { id: 'brew', name: '等茶的貓', pose: 'sit', coat: ['#fbf6ea', '#e0a15a', 'patch'], say: '你在看茶葉，牠在等你把椅子坐熱。', hint: '玩一次茶葉占卜', play: 'tea' },
  { id: 'candy', name: '偷糖的貓', pose: 'walk', coat: ['#3b3a3f', '#fbf6ea', 'tux'], say: '牠不吃糖，牠只是喜歡糖果紙的聲音。', hint: '賣茶糖的那家店', shop: 'candy' },
  { id: 'stage', name: '看戲的貓', pose: 'sit', coat: ['#e8dcc0', '#7a5136', 'point'], say: '台下總算有觀眾了，雖然牠從頭睡到尾。', hint: '廟前戲台，平常沒人的時候', story: ['p5', '平常空著的小戲台'] },
  { id: 'paper', name: '踩到漿糊的貓', pose: 'walk', coat: ['#fbf6ea', '#3b3a3f', 'patch'], say: '牠走過的地方，都多了一朵梅花。', hint: '做紙房子的那家店', shop: 'paper' },
  { id: 'stairs', name: '數階梯的貓', pose: 'sit', coat: ['#8d6b4a', '#4d3826', 'tabby'], say: '牠數過了，可是不告訴你有幾階。', hint: '往觀音台的樓梯口', road: ['p7', '往上的樓梯'] },
  { id: 'tea', name: '聞茶罐的貓', pose: 'loaf', coat: ['#fbf6ea', '#c98440', 'calico'], say: '聞了一整排，最後選了空的那一罐，鑽進去剛剛好。', hint: '博物館裡可以聞的茶罐', story: ['p1', '在館裡聞聞看'] },
  { id: 'fish', name: '數魚的貓', pose: 'sit', coat: ['#6f7780', '#474d55', 'plain'], say: '這條溪不能抓魚，牠知道，所以只用看的。', hint: '溪邊，坐下來的時候', story: ['p2', '坐下來看看溪水'] },
  { id: 'real1', name: '坐好的橘白貓', pose: 'sit', coat: ['#fdfaf2', '#dd9148', 'cap'], say: '真的貓。我們走過去的時候，牠坐得很端正。', hint: '水柳角68 那一頁的照片裡', real: [68, 78] },
  { id: 'real2', name: '上樓的黑貓', pose: 'walk', coat: ['#2f2e33', '#2f2e33', 'plain'], say: '真的貓。牠正要上樓，沒有空理我們。', hint: '水柳角68 那一頁的照片裡', real: [45, 58] },
  { id: 'real3', name: '回頭的橘白貓', pose: 'walk', coat: ['#fdfaf2', '#c98440', 'patch'], say: '真的貓。牠在最上面，只給我們看屁股。', hint: '水柳角68 那一頁的照片裡', real: [33, 17] },
];
