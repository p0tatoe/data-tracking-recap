<script>
  import { supabase } from './supabase';
  import { unlockedPlatforms, platformData } from './store.js';

  export let selectedPlatform;

  $: if (selectedPlatform) {
    errorMsg = '';
    advertisersUsingData = [];
    advertisersInteractedWith = [];
    adsInterests = [];
  }

  let advertisersUsingData = [];
  let advertisersInteractedWith = [];
  let adsInterests = [];
  
  let isLoading = false;
  let errorMsg = "";

  let isSaving = false;
  let saveSuccess = false;
  let saveError = "";

  const handleDirectoryUpload = async (event) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    isLoading = true;
    errorMsg = "";
    saveSuccess = false;
    saveError = "";
    
    // Reset state
    advertisersUsingData = [];
    advertisersInteractedWith = [];
    adsInterests = [];

    const fileMap = new Map();
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      // Store by filename
      fileMap.set(file.name, file);
    }

    try {
      if (selectedPlatform === 'Facebook') {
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
      } else {
        errorMsg = `${selectedPlatform} extraction logic is not yet implemented. Please wait for an update.`;
      }

    } catch (err) {
      console.error(err);
      errorMsg = "Error parsing files: " + err.message;
    } finally {
      isLoading = false;
    }
  };

  const saveToDatabase = async () => {
    isSaving = true;
    saveSuccess = false;
    saveError = "";

    try {
      const updateCounts = async (tableName, conflictColumn, dataArray) => {
        // If the user had no data for this category, we log "None" to track zero-counts
        const itemsToProcess = dataArray.length > 0 ? dataArray : ["None"];
        const chunkSize = 100; // Smaller chunks for the read-modify-write cycle
        
        for (let i = 0; i < itemsToProcess.length; i += chunkSize) {
          const chunk = itemsToProcess.slice(i, i + chunkSize);
          
          // 1. Fetch existing records to get their current count
          const { data: existingRecords, error: fetchError } = await supabase
            .from(tableName)
            .select(`${conflictColumn}, count, platform`)
            .eq('platform', selectedPlatform)
            .in(conflictColumn, chunk);
            
          if (fetchError) throw fetchError;
          
          const existingMap = new Map((existingRecords || []).map(r => [r[conflictColumn], r.count || 0]));
          
          // 2. Prepare upsert payload with incremented count
          const dataToUpsert = chunk.map(item => ({
            [conflictColumn]: item,
            platform: selectedPlatform,
            count: (existingMap.get(item) || 0) + 1
          }));
          
          // 3. Upsert the new counts
          const { error: upsertError } = await supabase
            .from(tableName)
            .upsert(dataToUpsert, { onConflict: `${conflictColumn},platform` });
            
          if (upsertError) throw upsertError;
        }
      };

      // Update all three tables with counts
      await updateCounts('advertisers_using_data', 'name', advertisersUsingData);
      await updateCounts('advertisers_interacted_with', 'name', advertisersInteractedWith);
      await updateCounts('ads_interests', 'interest', adsInterests);

      saveSuccess = true;
      unlockedPlatforms.update(p => ({ ...p, [selectedPlatform]: true }));
      platformData.update(d => ({
        ...d,
        [selectedPlatform]: {
          advertisersUsingData,
          advertisersInteractedWith,
          adsInterests
        }
      }));
    } catch (err) {
      console.error('Error saving data:', err);
      saveError = err.message;
    } finally {
      isSaving = false;
    }
  };
</script>



<div class="panel" style="margin-bottom: 2rem;">
  <label class="upload-area" for="folder-upload">
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--accent-color); margin-bottom: 1rem;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
    {#if selectedPlatform === 'Facebook'}
      <h3>Select the 3 Ad Information Files</h3>
      <p>
        Upload the following 3 files from your Facebook data export (HTML or JSON format).<br/>
        <a href="https://www.facebook.com/help/212802592074644" target="_blank" rel="noopener noreferrer" style="color: var(--accent-color); text-decoration: underline; font-size: 0.9rem;">Need help downloading your Facebook data?</a>
      </p>
      <ul style="text-align: left; margin: 1rem auto; max-width: 400px; color: var(--text-color);">
        <li><code>advertisers_using_your_activity_or_information</code></li>
        <li><code>advertisers_you've_interacted_with</code></li>
        <li><code>ad_preferences</code></li>
      </ul>
      <p style="font-size: 0.9rem; color: #94a3b8; max-width: 500px; margin: 0 auto 1.5rem auto;">
        Note: It is possible that one or more of these files do not exist in your export if they are empty. 
        For example, if you never clicked any ads, the "advertisers you've interacted with" file will be missing. This is completely normal! Just upload the ones you have.
      </p>
      <div style="display: flex; gap: 1rem; justify-content: center; margin-bottom: 1.5rem;">
        <img src="/fb_sc1.png" alt="Facebook Data Export Step 1" style="max-width: 250px; border-radius: 0.5rem; border: 1px solid var(--panel-border);" />
        <img src="/fb_sc2.png" alt="Facebook Data Export Step 2" style="max-width: 250px; border-radius: 0.5rem; border: 1px solid var(--panel-border);" />
      </div>
    {:else}
      <h3>Select {selectedPlatform} Data Folder</h3>
      <p>Upload your downloaded {selectedPlatform} data folder to extract your ad tracking profile.</p>
      {#if selectedPlatform === 'LinkedIn'}
        <p style="margin-top: 0.5rem;">
          <a href="https://www.linkedin.com/help/linkedin/answer/a1339364/downloading-your-account-data" target="_blank" rel="noopener noreferrer" style="color: var(--accent-color); text-decoration: underline; font-size: 0.9rem;">Need help downloading your LinkedIn data?</a>
        </p>
      {/if}
    {/if}
  </label>
  {#if selectedPlatform === 'Facebook'}
    <input 
      type="file" 
      id="folder-upload" 
      multiple 
      accept=".html,.json"
      on:change={handleDirectoryUpload}
    />
  {:else}
    <input 
      type="file" 
      id="folder-upload" 
      webkitdirectory 
      directory 
      multiple 
      on:change={handleDirectoryUpload}
    />
  {/if}
</div>

{#if isLoading}
  <div style="text-align: center; margin: 3rem 0;">
    <p>Analyzing your data...</p>
  </div>
{/if}

{#if errorMsg}
  <div style="color: var(--evil); background: rgba(239, 68, 68, 0.1); padding: 1rem; border-radius: 0.5rem; border: 1px solid rgba(239, 68, 68, 0.2); margin-bottom: 2rem;">
    {errorMsg}
  </div>
{/if}

{#if advertisersUsingData.length > 0 || advertisersInteractedWith.length > 0 || adsInterests.length > 0}
  
  <div class="panel" style="margin-bottom: 2rem; display: flex; flex-direction: column; align-items: center; text-align: center;">
    <h3 style="margin-bottom: 1rem;">Data Ready for Export!</h3>
    <p style="margin-bottom: 1.5rem; color: #94a3b8;">We've successfully extracted your profile. You can now save it permanently to your Supabase database.</p>
    
    <button on:click={saveToDatabase} disabled={isSaving}>
      {#if isSaving}
        Saving to Database...
      {:else}
        Save to Database
      {/if}
    </button>

    {#if saveSuccess}
      <p style="color: var(--success); margin-top: 1rem; font-weight: 500;">✓ Successfully saved all records to the database!</p>
    {/if}
    {#if saveError}
      <p style="color: var(--evil); margin-top: 1rem; font-weight: 500;">Error: {saveError}</p>
    {/if}
  </div>

  <div class="results-grid">
    <!-- Using Data -->
    <div class="panel result-card">
      <h3>
        Advertisers Using Your Data
        <span class="badge">{advertisersUsingData.length}</span>
      </h3>
      {#if advertisersUsingData.length > 0}
        <ul class="data-list">
          {#each advertisersUsingData as adv}
            <li>{adv}</li>
          {/each}
        </ul>
      {:else}
        <p style="color: #94a3b8; padding: 1rem 0;">No data found in this category.</p>
      {/if}
    </div>

    <!-- Interacted With -->
    <div class="panel result-card">
      <h3>
        Advertisers You've Interacted With
        <span class="badge">{advertisersInteractedWith.length}</span>
      </h3>
      {#if advertisersInteractedWith.length > 0}
        <ul class="data-list">
          {#each advertisersInteractedWith as adv}
            <li>{adv}</li>
          {/each}
        </ul>
      {:else}
        <p style="color: #94a3b8; padding: 1rem 0;">No data found in this category.</p>
      {/if}
    </div>

    <!-- Ads Interests -->
    <div class="panel result-card" style="grid-column: 1 / -1;">
      <h3>
        Your Ads Interests
        <span class="badge">{adsInterests.length}</span>
      </h3>
      {#if adsInterests.length > 0}
        <ul class="data-list" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 0.5rem; max-height: 500px;">
          {#each adsInterests as interest}
            <li>{interest}</li>
          {/each}
        </ul>
      {:else}
        <p style="color: #94a3b8; padding: 1rem 0;">No data found in this category.</p>
      {/if}
    </div>
  </div>
{/if}
