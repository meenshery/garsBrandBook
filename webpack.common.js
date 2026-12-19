const HtmlWebpackPlugin = require('html-webpack-plugin')
const HtmlWebpackPartialsPlugin = require('html-webpack-partials-plugin')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin')
const path = require('path')

const sections = [
  { slug: 'brand-platform', title: 'Бренд-платформа', icon: 'web' },
  { slug: 'typography', title: 'Типографика', icon: 'circle' },
  { slug: 'colors', title: 'Цвета', icon: 'star' },
  { slug: 'composition', title: 'Композиция', icon: 'set' },
  { slug: 'animation', title: 'Анимация', icon: 'thunder' },
  { slug: 'motion', title: 'Моушн', icon: 'search' },
  { slug: 'effects', title: 'Эффекты', icon: 'heart' },
  { slug: 'merch', title: 'Мерч', icon: 'eye' }
]

module.exports = {
  entry: {
    index: './src/index.js',
    page: './src/page.jsx'
  },

  output: {
    filename: '[name].js',
    path: path.resolve(__dirname, 'docs'),
    publicPath: 'auto'
  },

  module: {
    rules: [
      {
        test: /\.(js|jsx)$/i,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env', '@babel/preset-react']
          }
        }
      },
      {
        test: /\.css$/i,
        exclude: /node_modules/,
        use: [MiniCssExtractPlugin.loader, 'css-loader', 'postcss-loader']
      },
      {
        test: /\.html$/i,
        loader: 'html-loader'
      },
      {
        test: /\.(png|jpg|jpeg|gif|svg|webp|avif)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'images/[hash][ext][query]'
        }
      },
      {
        test: /\.(ttf|otf|woff|woff2)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'fonts/[hash][ext][query]'
        }
      }
    ]
  },

  plugins: [
    new MiniCssExtractPlugin(),

    new HtmlWebpackPlugin({
      hash: true,
      scriptLoading: 'defer',
      template: './src/index.html',
      filename: 'index.html',
      chunks: ['index']
    }),

    ...sections.map(
      (section) =>
        new HtmlWebpackPlugin({
          hash: true,
          scriptLoading: 'defer',
          template: './src/pages/section.ejs',
          filename: `pages/${section.slug}.html`,
          chunks: ['page'],
          templateParameters: { section }
        })
    ),

    new HtmlWebpackPartialsPlugin([
      {
        path: path.join(__dirname, './src/partials/analytics.html'),
        location: 'analytics',
        template_filename: '*',
        priority: 'replace'
      }
    ])
  ],

  optimization: {
    minimizer: [new CssMinimizerPlugin()]
  },

  resolve: {
    fallback: {
      stream: require.resolve('stream-browserify')
    }
  }
}
