const HtmlWebpackPlugin = require('html-webpack-plugin')
const HtmlWebpackPartialsPlugin = require('html-webpack-partials-plugin')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin')
const path = require('path')

const sections = [
  {
    slug: 'brand-platform',
    title: 'Бренд-платформа',
    icon: 'web',
    content: true
  },
  {
    slug: 'typography',
    title: 'Типографика',
    icon: 'circle',
    content: true
  },
  {
    slug: 'colors',
    title: 'Цвета',
    icon: 'star',
    content: true
  },
  {
    slug: 'composition',
    title: 'Композиция',
    icon: 'set',
    content: true
  },
  {
    slug: 'animation',
    title: 'Анимация',
    icon: 'thunder',
    content: true
  },
  {
    slug: 'motion',
    title: 'Моушн',
    icon: 'search',
    content: true
  },
  {
    slug: 'merch',
    title: 'Мерч',
    icon: 'eye',
    content: true
  }
]

const pageNames = sections.map((section) => `pages/${section.slug}.html`)

const footerPath = path.resolve(__dirname, 'src/partials/footer.html')
const headerNavPath = path.resolve(__dirname, 'src/partials/header-nav.html')

const contentPages = sections
  .filter((section) => section.content)
  .map((section) => ({
    filename: `pages/${section.slug}.html`,
    path: path.resolve(__dirname, `src/pages/${section.slug}.html`)
  }))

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
      },
      {
        test: /\.pdf$/i,
        type: 'asset/resource',
        generator: {
          filename: 'policy/[name][ext]'
        }
      },
      {
        test: /\.webm$/i,
        type: 'asset/resource',
        generator: {
          filename: 'videos/[hash][ext][query]'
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
          templateParameters: {
            section
          },
          cache: false
        })
    ),

    new HtmlWebpackPartialsPlugin([
      {
        path: path.join(__dirname, './src/partials/analytics.html'),
        location: 'analytics',
        template_filename: '*',
        priority: 'replace'
      },
      {
        path: headerNavPath,
        location: 'brand-navigation',
        template_filename: ['index.html', ...pageNames],
        priority: 'replace'
      },
      {
        path: footerPath,
        location: 'brand-footer',
        template_filename: pageNames,
        priority: 'replace'
      },

      ...contentPages.map((page) => ({
        path: page.path,
        location: 'brand-content',
        template_filename: page.filename,
        priority: 'replace'
      }))
    ]),

    {
      apply(compiler) {
        compiler.hooks.afterCompile.tap('BrandbookPartials', (compilation) => {
          compilation.fileDependencies.add(footerPath)
          compilation.fileDependencies.add(headerNavPath)

          contentPages.forEach((page) => {
            compilation.fileDependencies.add(page.path)
          })
        })
      }
    }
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
