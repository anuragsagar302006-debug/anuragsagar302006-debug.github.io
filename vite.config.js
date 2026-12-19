export default {
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'cockpit-loader',
              test: /three[\\/]+examples[\\/]+jsm[\\/]+loaders[\\/]+GLTFLoader\.js$/,
              includeDependenciesRecursively: false,
            },
            {
              name: 'three-vendor',
              test: /node_modules[\\/]+three[\\/]+/,
            },
          ],
        },
      },
    },
  },
};
