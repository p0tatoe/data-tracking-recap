<script>
  import { unlockedPlatforms, platformData } from './store.js';
  import { onMount } from 'svelte';
  import { processFacebookData, saveFacebookData } from './backend/FacebookBackend.js';

  export let selectedPlatform;

  let userCode = '';
  let showCodePopup = false;

  onMount(() => {
    userCode = localStorage.getItem('userCode');
    if (!userCode) {
      userCode = Math.random().toString(16).slice(2, 8); // e.g. "4a2f8c"
      localStorage.setItem('userCode', userCode);
    }
  });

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

    try {
      if (selectedPlatform === 'Facebook') {
        const result = await processFacebookData(files);
        if (result.errorMsg) {
          errorMsg = result.errorMsg;
        } else {
          advertisersUsingData = result.advertisersUsingData;
          advertisersInteractedWith = result.advertisersInteractedWith;
          adsInterests = result.adsInterests;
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
      if (!userCode) {
        throw new Error("User code not found.");
      }

      await saveFacebookData(userCode, selectedPlatform, {
        advertisersUsingData,
        advertisersInteractedWith,
        adsInterests
      });

      saveSuccess = true;
      showCodePopup = true;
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

{#if showCodePopup}
  <div class="modal-backdrop" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.7); display: flex; justify-content: center; align-items: center; z-index: 1000; backdrop-filter: blur(4px);">
    <div class="modal-content panel" style="max-width: 400px; text-align: center; border: 1px solid var(--accent-color);">
      <h2 style="margin-bottom: 1rem; color: var(--success);">Success!</h2>
      <p style="margin-bottom: 1rem;">Your data has been anonymously saved.</p>
      <p style="margin-bottom: 0.5rem; color: var(--text-muted); font-size: 0.9rem;">Keep this code safe. You can use it later to delete your data.</p>
      <div style="background: rgba(255,255,255,0.6); padding: 1rem; border-radius: 0.5rem; font-family: monospace; font-size: 1.5rem; letter-spacing: 2px; margin-bottom: 1.5rem; color: var(--accent-color);">
        {userCode}
      </div>
      <button style="width: 100%;" on:click={() => showCodePopup = false}>Close</button>
    </div>
  </div>
{/if}

<!-- Tutorial Blog Post Layout -->
<div class="tutorial-container">
  
  {#if selectedPlatform === 'Facebook'}
    <div class="tutorial-header">
      <h2>How to Export & Analyze Your Facebook Data</h2>
      <p class="tutorial-meta">By Data Tracking Recap • 3 min read</p>
    </div>

    <div class="tutorial-content">
      <div class="step-card panel">
        <div class="step-number">1</div>
        <div class="step-details">
          <h3>Request Your Data from Facebook</h3>
          <p>
            To get started, you'll need to download a copy of your information directly from Facebook. 
            You can find this in your Facebook account settings under <strong>"Download your information"</strong>.
          </p>
          <a href="https://www.facebook.com/help/212802592074644" target="_blank" rel="noopener noreferrer" class="link-button">View Official Instructions &rarr;</a>
          
          <div class="image-gallery">
            <figure>
              <img src="/fb_sc1.png" alt="Facebook Data Export Step 1" />
              <figcaption>Navigate to Settings & Privacy > Settings</figcaption>
            </figure>
          </div>
        </div>
      </div>

      <div class="step-card panel">
        <div class="step-number">2</div>
        <div class="step-details">
          <h3>Locate the Required Files</h3>
          <p>
            Once you have downloaded and extracted your Facebook data (in either HTML or JSON format), 
            we need <strong>3 specific files</strong> related to your ad tracking:
          </p>
          <ul class="styled-list">
            <li><code>advertisers_using_your_activity_or_information</code></li>
            <li><code>advertisers_you've_interacted_with</code></li>
            <li><code>ad_preferences</code></li>
          </ul>
          <div class="image-gallery">
            <figure>
              <img src="/fb_sc2.png" alt="Facebook Data Export Step 2" />
              <figcaption>Select the specific Ad Information files</figcaption>
            </figure>
          </div>
          <div class="info-alert">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="alert-icon"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
            <p><strong>Note:</strong> It is possible that one or more of these files do not exist in your export if they are empty. For example, if you never clicked any ads, the "advertisers you've interacted with" file will be missing. This is normal! Just upload the ones you have.</p>
          </div>
        </div>
      </div>

      <div class="step-card panel highlight-step">
        <div class="step-number">3</div>
        <div class="step-details">
          <h3>Upload Your Files</h3>
          <p>Ready? Click the area below to select your extracted files and let us analyze what Facebook knows about you.</p>
          
          <label class="upload-area premium-upload" for="folder-upload">
            <div class="upload-icon-wrapper">
              <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            </div>
            <h4>Select the 3 Ad Information Files</h4>
            <span class="upload-hint">Click here to browse your device</span>
          </label>
        </div>
      </div>
    </div>
  {:else}
    <div class="tutorial-header">
      <h2>How to Export & Analyze Your {selectedPlatform} Data</h2>
    </div>
    <div class="tutorial-content">
      <div class="step-card panel highlight-step">
        <div class="step-number">1</div>
        <div class="step-details">
          <h3>Upload Your {selectedPlatform} Data Folder</h3>
          <p>Upload your downloaded {selectedPlatform} data folder to extract your ad tracking profile.</p>
          {#if selectedPlatform === 'LinkedIn'}
            <p style="margin-top: 0.5rem; margin-bottom: 1.5rem;">
              <a href="https://www.linkedin.com/help/linkedin/answer/a1339364/downloading-your-account-data" target="_blank" rel="noopener noreferrer" class="link-button">Need help downloading your LinkedIn data? &rarr;</a>
            </p>
          {/if}
          <label class="upload-area premium-upload" for="folder-upload">
            <div class="upload-icon-wrapper">
              <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            </div>
            <h4>Select {selectedPlatform} Data Folder</h4>
            <span class="upload-hint">Click here to browse your device</span>
          </label>
        </div>
      </div>
    </div>
  {/if}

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
  <div style="color: var(--evil); background: rgba(194, 74, 64, 0.1); padding: 1rem; border-radius: 0.5rem; border: 1px solid rgba(194, 74, 64, 0.2); margin-bottom: 2rem;">
    {errorMsg}
  </div>
{/if}

{#if advertisersUsingData.length > 0 || advertisersInteractedWith.length > 0 || adsInterests.length > 0}
  
  <div class="panel" style="margin-bottom: 2rem; display: flex; flex-direction: column; align-items: center; text-align: center;">
    <h3 style="margin-bottom: 1rem;">Data Ready for Export!</h3>
    <p style="margin-bottom: 1.5rem; color: var(--text-muted);">We've successfully extracted your profile. You can now save it permanently to your Supabase database.</p>
    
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
        <p style="color: var(--text-muted); padding: 1rem 0;">No data found in this category.</p>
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
        <p style="color: var(--text-muted); padding: 1rem 0;">No data found in this category.</p>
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
        <p style="color: var(--text-muted); padding: 1rem 0;">No data found in this category.</p>
      {/if}
    </div>
  </div>
{/if}

