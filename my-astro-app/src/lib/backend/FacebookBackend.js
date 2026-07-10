import { supabase } from '../supabase.js';

export const processFacebookData = async (files) => {
  let advertisersUsingData = [];
  let advertisersInteractedWith = [];
  let adsInterests = [];
  let errorMsg = "";

  const fileMap = new Map();
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    fileMap.set(file.name, file);
  }

  let filesFound = 0;

  const getFile = (baseName) => {
    for (let [name, file] of fileMap.entries()) {
      const normalizedName = name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const normalizedBase = baseName.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (normalizedName.includes(normalizedBase)) return file;
    }
    return null;
  };

  const extractFromHTML = (doc, query, extractFn) => {
    const elements = doc.querySelectorAll(query);
    const names = new Set();
    elements.forEach(el => {
      const val = extractFn(el);
      if (val && val.trim() && val.trim() !== 'Name') names.add(val.trim());
    });
    return Array.from(names);
  };

  const extractFromJson = (jsonObj) => {
    const names = new Set();
    const traverse = (obj) => {
      if (Array.isArray(obj)) {
        obj.forEach(traverse);
      } else if (obj !== null && typeof obj === 'object') {
        if (typeof obj.advertiser_name === 'string') names.add(obj.advertiser_name);
        else if (typeof obj.name === 'string') names.add(obj.name);
        else if (typeof obj.title === 'string') names.add(obj.title);
        Object.values(obj).forEach(traverse);
      }
    };
    traverse(jsonObj);
    return Array.from(names);
  };

  try {
    // 1. Advertisers using your activity or information
    const file1 = getFile('advertisers_using_your_activity_or_information');
    if (file1) {
      filesFound++;
      const text = await file1.text();
      if (file1.name.endsWith('.json')) {
        advertisersUsingData = extractFromJson(JSON.parse(text));
      } else {
        const doc = new DOMParser().parseFromString(text, 'text/html');
        advertisersUsingData = extractFromHTML(doc, '._2ph_._a6-p', el => el.textContent);
      }
    }

    // 2. Advertisers you've interacted with
    const file2 = getFile("advertisers_youve_interacted_with");
    if (file2) {
      filesFound++;
      const text = await file2.text();
      if (file2.name.endsWith('.json')) {
        advertisersInteractedWith = extractFromJson(JSON.parse(text));
      } else {
        const doc = new DOMParser().parseFromString(text, 'text/html');
        const tds = doc.querySelectorAll('td');
        const names = new Set();
        for (let i = 0; i < tds.length; i++) {
          if (tds[i].textContent.trim() === 'Title' && tds[i+1]) {
            names.add(tds[i+1].textContent.trim());
          }
        }
        advertisersInteractedWith = Array.from(names);
      }
    }

    // 3. Ad preferences (interests)
    const file3 = getFile('ad_preferences') || getFile('ad_interests');
    if (file3) {
      filesFound++;
      const text = await file3.text();
      if (file3.name.endsWith('.json')) {
        adsInterests = extractFromJson(JSON.parse(text));
      } else {
        const doc = new DOMParser().parseFromString(text, 'text/html');
        const headers = Array.from(doc.querySelectorAll('h2'));
        const interestsHeader = headers.find(h => h.textContent.includes('Ads interests'));
        
        const interests = new Set();
        if (interestsHeader && interestsHeader.nextElementSibling) {
          const container = interestsHeader.nextElementSibling;
          const elements = container.querySelectorAll('._2ph_._a6-p');
          elements.forEach(el => {
            if (el.textContent && el.textContent.trim() && el.textContent.trim() !== 'Name') {
              interests.add(el.textContent.trim());
            }
          });
        }
        adsInterests = Array.from(interests);
      }
    }

    if (filesFound === 0) {
      errorMsg = "Could not find any of the 3 required Facebook data files. Please ensure you uploaded at least one of them.";
    }
  } catch (err) {
    console.error(err);
    errorMsg = "Error parsing files: " + err.message;
  }

  return { advertisersUsingData, advertisersInteractedWith, adsInterests, errorMsg };
};

export const saveFacebookData = async (userCode, platform, data) => {
  const { error: rpcError } = await supabase.rpc('save_user_data', {
    p_user_code: userCode,
    p_platform: platform,
    p_advertisers_using_data: data.advertisersUsingData,
    p_advertisers_interacted_with: data.advertisersInteractedWith,
    p_ads_interests: data.adsInterests
  });
  if (rpcError) throw rpcError;
};
