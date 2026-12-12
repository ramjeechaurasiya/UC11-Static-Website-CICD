pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    environment {
        AWS_DEFAULT_REGION = 'ap-south-1'
        VITE_APP_ENV = 'STAGING'
        VITE_APP_VERSION = '1.0.0'
    }

    stages {
        stage('Verify Tools') {
            steps {
                sh 'node --version'
                sh 'npm --version'
                sh 'aws --version'
            }
        }

        stage('Install Dependencies') {
            steps {
                dir('frontend') {
                    sh 'npm ci'
                }
            }
        }

        stage('Build CRAVE') {
            steps {
                dir('frontend') {
                    sh '''
                        export VITE_COMMIT_SHA=$(git rev-parse --short HEAD)
                        npm run build
                        test -f dist/index.html
                    '''
                }
            }
        }

        stage('Deploy to S3 Staging') {
            steps {
                dir('frontend') {
                    sh '''
                        aws s3 sync dist/ s3://uc11-crave-staging-542701343980/ \
                          --region ap-south-1 \
                          --delete
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'CRAVE staging build and deployment succeeded.'
        }
        failure {
            echo 'Pipeline failed. Check Jenkins console output.'
        }
    }
}
