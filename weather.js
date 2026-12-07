const WEATHER_OPTIONS = [
  ['', 'Select weather / 選擇天氣'], ['Sunny', 'Sunny / 晴天'], ['Cloudy', 'Cloudy / 多雲'],
  ['Overcast', 'Overcast / 陰天'], ['Light rain', 'Light rain / 小雨'],
  ['Heavy rainfall', 'Heavy rainfall / 大雨'], ['Showers', 'Showers / 驟雨'],
  ['Thunderstorm', 'Thunderstorm / 雷暴'], ['Other', 'Other / 其他']
];

(() => {
  const input = $('weather');
  const label = input.parentElement;
  const select = document.createElement('select');
  select.id = 'safetyWeather';
  for (const [value, text] of WEATHER_OPTIONS) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = text;
    select.append(option);
  }
  const customLabel = document.createElement('label');
  customLabel.textContent = 'Other weather / 其他天氣';
  label.append(select);
  customLabel.append(input);
  label.after(customLabel);
  let customWeather = '';
  function sync() {
    const value = input.value;
    const standard = WEATHER_OPTIONS.some(([option]) => option === value && option !== 'Other');
    select.value = standard ? value : 'Other';
    customLabel.hidden = select.value !== 'Other';
    if (!standard) customWeather = value;
  }
  select.addEventListener('change', () => {
    customLabel.hidden = select.value !== 'Other';
    input.value = select.value === 'Other' ? customWeather : select.value;
  });
  input.addEventListener('input', () => { customWeather = input.value; });
  const previousFill = fill;
  fill = () => { previousFill(); sync(); };
  sync();
})();
