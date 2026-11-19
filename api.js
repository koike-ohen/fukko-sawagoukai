(function(){
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbz9Z5oYpfTWimCebduhoqyZMKeRP4PBpzvOYYAJobiU--xc4S03EQNyicNLc9vOnbuK/exec";
  function runner(ok, ng){
    return new Proxy({}, { get: function(_, name){
      if (name === 'withSuccessHandler') return function(f){ return runner(f, ng); };
      if (name === 'withFailureHandler') return function(f){ return runner(ok, f); };
      return function(){
        var body = JSON.stringify({ fn: name, args: [].slice.call(arguments) });
        // text/plain keeps this a "simple" request: no preflight, which Apps Script cannot answer.
        fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, credentials: 'omit' })
          .then(function(r){ return r.json(); })
          .then(function(d){ if (d.error) throw new Error(d.error); return d.result; })
          .then(ok, ng);
      };
    } });
  }
  window.google = { script: {
    run: runner(function(){}, function(){}),
    url: { getLocation: function(cb){
      var p = {};
      new URLSearchParams(location.search).forEach(function(v, k){ p[k] = v; });
      cb({ parameter: p });
    } }
  } };
})();
