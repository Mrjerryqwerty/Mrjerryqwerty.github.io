/* Where the "Submit" in the lead record saves to. Until url and key are filled in, Submit only opens the visitor's mail app.
   url = the Supabase project URL (https://xxxx.supabase.co). key = that project's "anon" / publishable key.
   That key is meant to be public: the table must allow INSERT only (see Portfolio\supabase-setup.sql). Never put the service_role key here. */
window.HK_LEADS = { url: "https://dptoelwnmcghzglkijim.supabase.co", key: "sb_publishable_FOKYAQjZcbt-WpTG9xXCpw_p_MQnvSy", table: "leads", to: "hkanojiya007@gmail.com" };