Object.assign(process.env,{LOCAL_TEST:'1',TEACHER_EMAIL:'teacher@example.test',SMTP_URL:'',TENANT_ID:''})
await import('./server.mjs')
console.log('Local training preview at http://127.0.0.1:3111')
