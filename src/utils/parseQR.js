// Detects what a scanned QR contains and which action fits it.
// Returns { type, label, display, action?: { title, icon, url }, copy?: { title, value } }

// Reads `KEY:value;` fields used by WIFI:, MECARD:, MATMSG: (\; escapes a semicolon)
const field = (data, key) => {
  const match = data.match(new RegExp(`[:;]${key}:((?:\\\\.|[^;])*)`));
  return match ? match[1].replace(/\\(.)/g, '$1') : '';
};

// Reads `KEY...:value` lines of a vCard (ignores params like TEL;TYPE=CELL)
const vcardLine = (data, key) => {
  const match = data.match(new RegExp(`^${key}[^:\\n]*:(.*)$`, 'im'));
  return match ? match[1].trim() : '';
};

const contact = (name, phone, email) => ({
  type: 'CONTACT',
  label: 'Contact',
  display: [name, phone, email].filter(Boolean).join('\n'),
  ...(phone
    ? { action: { title: 'Call', icon: 'call-outline', url: `tel:${phone}` } }
    : email
      ? { action: { title: 'Email', icon: 'mail-outline', url: `mailto:${email}` } }
      : {}),
});

export const parseQR = (data = '') => {
  const upper = data.toUpperCase();

  if (upper.startsWith('WIFI:')) {
    const ssid = field(data, 'S');
    const password = field(data, 'P');
    return {
      type: 'WIFI',
      label: 'Wi-Fi Network',
      display: `Network: ${ssid || 'Unknown'}\nPassword: ${password || 'None'}`,
      ...(password ? { copy: { title: 'Copy Pass', value: password } } : {}),
    };
  }

  if (/^https?:\/\//i.test(data)) {
    let hostname = data;
    try {
      hostname = new URL(data).hostname;
    } catch {}
    return {
      type: 'URL',
      label: `Link to: ${hostname}`,
      display: data,
      action: { title: 'Open', icon: 'open-outline', url: data },
    };
  }

  if (upper.startsWith('MAILTO:') || upper.startsWith('MATMSG:')) {
    const url = upper.startsWith('MAILTO:')
      ? data
      : `mailto:${field(data, 'TO')}?subject=${encodeURIComponent(field(data, 'SUB'))}&body=${encodeURIComponent(field(data, 'BODY'))}`;
    return {
      type: 'EMAIL',
      label: 'Email',
      display: decodeURIComponent(url.slice(7).split('?')[0]),
      action: { title: 'Email', icon: 'mail-outline', url },
    };
  }

  if (upper.startsWith('TEL:')) {
    return {
      type: 'PHONE',
      label: 'Phone Number',
      display: data.slice(4),
      action: { title: 'Call', icon: 'call-outline', url: data },
    };
  }

  if (upper.startsWith('SMSTO:') || upper.startsWith('SMS:')) {
    const [number = '', ...body] = data.replace(/^smsto:|^sms:/i, '').split(':');
    const message = body.join(':');
    return {
      type: 'SMS',
      label: 'SMS',
      display: message ? `${number}\n${message}` : number,
      action: {
        title: 'Message',
        icon: 'chatbubble-outline',
        url: `sms:${number}${message ? `&body=${encodeURIComponent(message)}` : ''}`,
      },
    };
  }

  if (upper.startsWith('GEO:')) {
    const coords = data.slice(4).split(/[?;]/)[0];
    return {
      type: 'GEO',
      label: 'Location',
      display: coords,
      action: {
        title: 'Map',
        icon: 'map-outline',
        url: `https://maps.apple.com/?ll=${coords}&q=${coords}`,
      },
    };
  }

  if (upper.startsWith('BEGIN:VCARD')) {
    return contact(
      vcardLine(data, 'FN') || vcardLine(data, 'N').replace(/;+/g, ' ').trim(),
      vcardLine(data, 'TEL'),
      vcardLine(data, 'EMAIL')
    );
  }

  if (upper.startsWith('MECARD:')) {
    return contact(
      field(data, 'N').replace(/,/g, ' '),
      field(data, 'TEL'),
      field(data, 'EMAIL')
    );
  }

  return {
    type: 'TEXT',
    label: 'Text',
    display: data,
    action: {
      title: 'Search',
      icon: 'search-outline',
      url: `https://www.google.com/search?q=${encodeURIComponent(data)}`,
    },
  };
};
