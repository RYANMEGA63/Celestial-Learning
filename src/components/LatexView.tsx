import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { WebView } from 'react-native-webview';
import { colors, radius } from '../theme';

interface LatexViewProps {
  latex: string;
  style?: ViewStyle;
  height?: number;
}

export const LatexView = ({ latex, style, height = 90 }: LatexViewProps) => {
  const safe = latex
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/'/g, "\\'");

  const html = `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<script>
window.MathJax={tex:{inlineMath:[['$','$'],['\\\\(','\\\\)']],displayMath:[['$$','$$']]},svg:{fontCache:'global'}};
</script>
<script async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg.js"></script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:transparent;width:100%}
body{display:flex;align-items:center;justify-content:center;padding:12px;min-height:${height}px}
#f{color:#f8fafc;font-size:20px;text-align:center;word-break:break-all;width:100%}
mjx-container svg{fill:#f8fafc}
</style>
</head>
<body>
<div id="f">$$${safe}$$</div>
<script>
document.addEventListener('DOMContentLoaded',function(){
  if(window.MathJax&&MathJax.typesetPromise){MathJax.typesetPromise([document.getElementById('f')]);}
});
</script>
</body>
</html>`;

  return (
    <View style={[styles.container, { height }, style]}>
      <WebView
        source={{ html }}
        style={styles.webview}
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.bgInput,
    borderRadius: radius.md,
    overflow: 'hidden',
    width: '100%',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
